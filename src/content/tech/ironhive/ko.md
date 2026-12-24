---
id: ironhive
lang: ko
dek: "여러 회사의 언어 모델과 내 컴퓨터에서 도는 모델을 같은 코드로 부르고, 여러 에이전트에게 일을 나눠 맡기는 .NET 프레임워크입니다."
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

해외여행을 가면 나라마다 콘센트 모양이 다릅니다. 노트북을 바꾸는 사람은 없습니다. 어댑터 하나를 끼우고 같은 노트북을 씁니다.

언어 모델도 회사마다 콘센트가 다릅니다. 부르는 방법도, 받아 주는 설정도, 오류를 알리는 방식도 제각각입니다. 이 기술은 그 사이에 끼우는 어댑터입니다. 앱은 같은 코드를 쓰고, 어느 모델에 꽂을지는 이름으로 고릅니다. 클라우드의 모델이든 사무실 컴퓨터에서 도는 모델이든 마찬가지입니다.

## 무엇을 푸나

모델 하나에 맞춰 지은 앱은 모델을 바꿀 때 다시 지어야 합니다. 더 나은 모델이 나와도, 비용을 줄이려 해도, 데이터를 밖으로 내보낼 수 없어도 같은 벽을 만납니다. 일이 커져 에이전트 여럿이 나눠 맡게 되면 순서와 실패 처리까지 직접 짜야 합니다.

이 기술은 두 가지를 앱에서 덜어 냅니다. 모델을 부르는 일과, 여러 에이전트를 엮는 일입니다.

## 무엇을 잘하나

**실패가 종류로 나뉘어 돌아옵니다.** 입력이 모델의 한도를 넘은 것, 잠시 기다리면 풀리는 사용량 한도, 기다려도 풀리지 않는 결제 문제가 서로 다른 예외로 옵니다. 그래서 오류 문구를 뜯어 읽지 않고도 «줄여서 다시» 와 «기다렸다 다시» 를 코드로 가를 수 있습니다. 이미 흐르기 시작한 답이 중간에 끊긴 것도 정상 종료로 넘기지 않고 예외로 알립니다.

**쓴 만큼을 내역으로 돌려줍니다.** 입력과 출력의 합계에 더해 캐시에서 읽은 토큰, 캐시에 쓴 토큰, 추론에 쓴 토큰을 공급자가 보고하는 만큼 싣습니다. 회사마다 값을 다르게 매기는 부분이라, 앱이 비용을 직접 다시 계산할 수 있습니다.

**.NET 의 표준과 맞물립니다.** 등록한 모델을 Microsoft.Extensions.AI 의 `IChatClient` 와 `IEmbeddingGenerator` 로 내어 주므로, 그 인터페이스에 맞춰 쓴 코드에 그대로 꽂힙니다. 여러 에이전트를 엮은 실행은 OpenTelemetry 로 추적할 수 있습니다.

**로컬 서버에서 생기는 문제를 미리 풀어 두었습니다.** `localhost` 가 IPv6 주소로 먼저 풀려도 IPv4 로만 듣는 로컬 서버에 곧바로 붙습니다. 응답이 침묵하는 시간에 한도를 정해 두면, 긴 입력을 읽느라 느린 답과 죽은 연결을 가를 수 있습니다. OpenAI 호환 서버의 모델이 요청한 추론 강도나 응답 형식을 거절하면 조정해 다시 보내고, 무엇을 바꿨는지 응답에 경고로 남깁니다.

## 어떻게 작동하나

아래 그림에서 볼 것은 앱이 모델과 직접 닿지 않는다는 점입니다.

```mermaid 그림 1. 앱은 에이전트에게 말하고, 에이전트에 적힌 이름이 어느 모델로 갈지 정합니다.
flowchart LR
  A([앱]) --> B[에이전트<br/>이름 · 모델]
  B --> D[OpenAI]
  B --> E[Anthropic]
  B --> F[Google]
  B --> G[로컬 · 호환<br/>서버]
```

모델을 제공하는 곳마다 이름을 붙여 등록해 둡니다. 에이전트는 이름, 모델, 지시, 쓸 수 있는 도구를 묶은 것입니다. 이름과 모델만 바꾸면 같은 에이전트가 다른 모델로 일합니다. Ollama · LM Studio · vLLM 처럼 OpenAI 와 같은 방식으로 말하는 서버는 주소만 적으면 됩니다.

도구는 .NET 메서드로 만들거나, MCP 서버와 OpenAPI 명세에서 가져옵니다. 모델이 도구를 쓰겠다고 하면 프레임워크가 실행하고 결과를 돌려주며 답이 나올 때까지 이어 갑니다.

## 여러 에이전트를 엮는 여섯 가지 방법

| 방법 | 일이 흐르는 모습 |
|---|---|
| 순차 | 앞 에이전트의 결과를 다음 에이전트가 이어받습니다 |
| 병렬 | 같은 일을 여럿이 동시에 하고 결과를 모읍니다 |
| 넘기기 | 맡은 에이전트가 더 알맞은 에이전트에게 넘깁니다 |
| 그룹 대화 | 여럿이 차례로 발언하고, 정한 조건이 되면 끝냅니다 |
| 허브 | 가운데 에이전트가 일을 나눠 주고 결과를 종합합니다 |
| 그래프 | 조건에 따라 갈라지고 다시 만나는 흐름을 그립니다 |

특정 에이전트가 움직이기 전에 사람의 승인을 받게 할 수 있습니다. 순차로 엮고 진행 상황을 저장해 두면, 거절로 멈춘 일도 승인한 뒤 끝난 단계를 되풀이하지 않고 이어집니다.

## 세 가지 원칙

<div class="principles">
<div><b>클라우드 없이도 돈다</b>로컬 우선으로 설계했습니다. 모델을 내 컴퓨터나 사내 서버에서 돌리면 인터넷이 끊긴 곳에서도, 데이터를 밖으로 내보낼 수 없는 곳에서도 같은 코드가 동작합니다.</div>
<div><b>모델의 까다로움은 프레임워크가 맡는다</b>어떤 모델은 흔한 설정 하나에도 요청 전체를 거절합니다. 프레임워크는 모델이 받지 않는 샘플링 값을 빼고 보내고, 뺐다는 사실을 응답에 경고로 남깁니다. 회사마다 다른 «입력이 너무 길다» 오류도 한 가지 예외로 모읍니다.</div>
<div><b>그래프는 반드시 끝난다</b>그래프 흐름에 되돌아가는 고리가 있으면 만들 때 거절합니다. 반복이 필요한 일은 횟수나 끝낼 조건을 정하는 허브와 그룹 대화가 맡습니다.</div>
</div>

## 어디에 쓰나

.NET 으로 만든 업무 시스템에 AI 기능을 넣을 때, 특히 모델을 한 회사에 묶어 두고 싶지 않거나 사내에서만 돌려야 할 때 맞습니다. 재시도 · 시간 제한 · 대체 모델은 에이전트를 감싸는 부품으로 더합니다. 예를 들어 클라우드 모델이 응답하지 않으면 로컬 모델이 대신 답하게 할 수 있습니다.

문서를 읽고 검색하는 일은 이 패키지에 넣지 않았습니다. 같은 생태계의 [FileFlux](https://github.com/iyulab/FileFlux) 와 [FluxIndex](https://github.com/iyulab/FluxIndex) 가 맡습니다.

## 시작하기

.NET 10 이상의 콘솔 프로젝트에 패키지 둘을 더합니다.

```
dotnet add package IronHive.Core
dotnet add package IronHive.Providers.OpenAI.Compatible
```

내 컴퓨터에서 도는 OpenAI 호환 서버에 말을 거는 코드입니다. 주소와 모델 이름만 자기 것으로 바꿉니다.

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

클라우드 모델로 옮기려면 그 회사의 패키지를 더해 등록하고 `cfg.Provider` 와 `cfg.Model` 을 바꿉니다. 아직 1.0 이전이라 판이 바뀔 때 코드를 고쳐야 할 수 있습니다. 바뀐 점은 리포지토리의 변경 기록에 있습니다.
