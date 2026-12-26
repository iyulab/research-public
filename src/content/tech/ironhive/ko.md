---
id: ironhive
lang: ko
dek: "클라우드 LLM과 로컬 LLM을 같은 API로 호출하고, 멀티 에이전트 오케스트레이션을 구성하는 .NET 프레임워크입니다."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/ironhive#readme"
  - label: "아키텍처"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/ARCHITECTURE.md"
  - label: "오케스트레이션"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/ORCHESTRATION.md"
  - label: "프로바이더 설정"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/PROVIDERS.md"
approved: 2026-12-18
related_tech: [legateai]
---

사내 시스템에 문서 요약 기능을 넣으면서 한 회사의 LLM(대규모 언어 모델) API를 연동했다고 합시다. 반년 뒤 다른 회사에서 더 낫고 싼 모델이 나왔습니다. 고객사 한 곳은 문서를 외부로 내보낼 수 없으니 온프레미스 모델을 쓰자고 합니다. API 호출 방식도, 지원하는 파라미터도, 오류 형식도 달라서 요약 기능을 두 번 다시 짜게 됩니다.

저희가 공개한 [IronHive](https://github.com/iyulab/ironhive)는 그 사이에 놓는 추상화 레이어로, 멀티 프로바이더를 지원하는 .NET 프레임워크입니다. 앱은 하나의 인터페이스로 호출하고, 프로바이더와 모델은 이름으로 고릅니다. OpenAI와 Anthropic, Google의 모델을 호출할 수 있고, 로컬이나 온프레미스 서버에서 도는 Ollama, LM Studio, vLLM은 엔드포인트 주소만 적으면 됩니다.

멀티 에이전트 오케스트레이션도 다룹니다. 하나가 초안을 쓰고 다른 하나가 검토하는 순차 실행, 같은 질문을 여럿에게 던져 답을 모으는 병렬 실행, 접수를 맡은 에이전트가 알맞은 담당에게 넘기는 핸드오프를 구성할 수 있습니다. 도중에 사람의 승인을 받는 휴먼 인 더 루프(human-in-the-loop) 단계를 넣을 수도 있고, 순차 실행이라면 체크포인트에서 재개할 수 있습니다.

## 공통 기능만 추상화하면 쓸모가 없습니다

여러 프로바이더를 추상화하는 가장 쉬운 길은 모두가 가진 기능만 남기는 것입니다. 텍스트를 보내고 텍스트를 받는 기능만 두는 식입니다. 그러면 교체하기는 쉽지만 각 모델이 잘하는 것을 쓰지 못합니다. 거꾸로 모든 기능을 노출하면 앱이 다시 특정 벤더에 종속됩니다(벤더 락인).

그 중간에서 가장 까다로웠던 것은 파라미터입니다. 출력의 무작위성을 조절하는 temperature가 좋은 예입니다. 많은 모델이 받는 흔한 설정인데, 추론(reasoning) 모델 가운데는 이 값이 들어 있으면 요청 전체를 거절하는 것이 있습니다. 앱 개발자는 모델 이름만 바꿨는데 갑자기 아무 답도 오지 않습니다.

IronHive는 모델이 받지 않는 값을 빼고 보냅니다. 대신 뺐다는 사실을 응답에 경고로 남깁니다. 말없이 빼면 편하지만, 답이 전과 다른 원인을 찾는 사람은 자기가 준 설정이 전달되지 않았다는 것을 알 길이 없습니다.

## 오류 유형별 재시도 전략

모델 호출은 자주 실패합니다. 어떻게 해야 하는지는 원인에 따라 다릅니다. 입력이 컨텍스트 길이를 넘어 거절당했다면 줄여서 다시 보내야 합니다. 레이트 리밋(호출 빈도 제한)에 걸렸다면 기다렸다가 재시도하면 됩니다. 사용 한도(quota)를 다 썼다면 기다려도 소용없고 사람이 나서야 합니다.

문제는 프로바이더마다 이것을 다르게 알려 준다는 점입니다. 같은 오류 코드가 한 곳에서는 기다리라는 뜻이고 다른 곳에서는 결제가 막혔다는 뜻이기도 합니다. 앱마다 오류 메시지를 파싱하는 코드를 갖게 되고, 메시지가 바뀌면 그 코드가 깨집니다. IronHive는 오류를 유형별로 분류해 돌려주어, 앱은 «줄여서 다시»와 «기다렸다 다시»와 «사람에게»를 구분할 수 있습니다.

알아채기 가장 어려운 실패는 답이 나오다가 끊기는 것입니다. 긴 답은 토큰 단위로 스트리밍됩니다. 중간에 연결이 끊기면 그때까지 온 텍스트가 남는데, 문장이 마침 마침표에서 끊겼다면 다 온 답처럼 보입니다. 계약서 요약에서 마지막 두 조항이 빠진 셈입니다. 그래서 종료 신호를 받지 못한 응답은 정상으로 넘기지 않고 예외로 알립니다.

로컬 LLM에는 또 다른 구별이 필요합니다. 긴 문서를 넣으면 첫 토큰이 나올 때까지(TTFT) 몇 분이 걸리기도 합니다. 입력을 처리하는 중인지 멈춘 것인지 외부에서는 알 수 없습니다. 응답이 없는 시간에 한도(타임아웃)를 정해 두는 것이 지금 할 수 있는 방법이고, 그 한도가 얼마여야 하는지는 하드웨어와 문서의 길이에 따라 다릅니다.

## 모델을 교체할 수 있다는 말의 한계

코드를 고치지 않고 모델을 바꿀 수 있다는 것이 같은 결과가 나온다는 뜻은 아닙니다. 한 모델에 맞춰 다듬은 프롬프트는 다른 모델에서 엉뚱하게 해석되기도 하고, 도구 호출(tool calling)을 언제 할지에 대한 판단도 모델마다 다릅니다. IronHive가 맞춰 주는 것은 인터페이스까지입니다. 모델을 바꾸면 자기 업무의 평가 세트로 회귀 테스트를 다시 해야 하며, 이 일은 프레임워크가 대신하지 못합니다. 확인할 수 있도록 토큰 사용량을 상세 내역까지 반환하고 실행 과정을 OpenTelemetry로 트레이싱할 수 있게 해 두었습니다.

비슷한 한계가 여러 에이전트를 조합할 때도 있습니다. 에이전트끼리 핸드오프하게 하면 서로에게 계속 되넘기는 무한 루프가 생길 수 있습니다. 분기하고 합류하는 워크플로를 DAG(비순환 방향 그래프)로 정의하는 방식에서는 순환이 있으면 생성 시점에 거절합니다. 흐름이 반드시 끝난다는 것을 실행해 보지 않고도 보장하기 위해서입니다. 반복이 필요한 일은 횟수나 종료 조건을 정하는 다른 방식으로 구성합니다. 다만 끝난다는 것과 좋은 답에 이른다는 것은 다릅니다. 후자를 보장하는 구조는 아직 알지 못합니다.

## 써 보려면

.NET 10 이상의 콘솔 프로젝트에 패키지 둘을 더합니다.

```
dotnet add package IronHive.Core
dotnet add package IronHive.Providers.OpenAI.Compatible
```

로컬 LLM 서버를 호출하는 코드입니다. 주소와 모델 이름을 자기 것으로 바꿉니다.

```
using IronHive.Abstractions;
using IronHive.Abstractions.Messages.Content;
using IronHive.Core;
using IronHive.Core.Agent;
using IronHive.Providers.OpenAI.Compatible;

var hive = new HiveServiceBuilder()
    .AddOpenAICompatibleProviders("local",
        new OpenAICompatibleConfig { BaseUrl = "http://localhost:8080" })
    .Build();

var agent = hive.CreateAgentFrom(cfg =>
{
    cfg.Provider = "local";
    cfg.Model = "my-model";
    cfg.Instructions = "한 문장으로 답합니다.";
});

var reply = await agent.InvokeAsync("벌은 왜 춤을 추나요?");
foreach (var text in reply.Message?.Content.OfType<TextMessageContent>() ?? [])
    Console.WriteLine(text.Value);
```

클라우드 모델로 전환하려면 그 프로바이더의 패키지를 더해 등록하고 `cfg.Provider`와 `cfg.Model`을 바꿉니다. .NET의 표준 AI 인터페이스인 `IChatClient`로도 제공하므로 그 인터페이스를 받는 코드에 바로 연결할 수 있습니다. 아직 1.0 이전입니다.
