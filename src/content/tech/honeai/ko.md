---
id: honeai
lang: ko
dek: "싼 모델부터 사람까지 층으로 세워, 맡을 자격을 보인 층이 답하게 하고 모든 답에 누가 왜 답했는지를 남기는 .NET 라이브러리입니다."
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/HoneAI#readme"
  - label: "헌장(무엇이고 무엇이 아닌가)"
    url: "https://github.com/iyulab/HoneAI/blob/main/docs/CHARTER.md"
related_tech: [mloop]
approved: 2026-12-18
---

공장 검사대에 신입 검사원이 왔다고 해 봅시다. 첫날부터 혼자 합격 도장을 찍게 하지는 않습니다. 신입은 자기 판단을 적어만 두고, 도장은 베테랑이 찍습니다. 둘의 판단이 잘 맞는다는 것이 쌓이면 쉬운 부품부터 신입에게 맡깁니다. 그래도 불량이 의심되는 것은 베테랑에게 가져가고, 신입이 통과시킨 것도 가끔 골라 다시 봅니다.

HoneAI 는 이 방식을 AI 에 옮긴 라이브러리입니다. 신입 자리에는 빠르고 싼 모델이나 규칙이, 베테랑 자리에는 언어 모델이나 사람이 섭니다. 싼 층이 자격을 얻은 만큼 일을 넘겨받으므로, 비싼 판단은 꼭 필요한 곳에 쓰입니다.

## 무엇을 푸나

작은 모델은 싸고 빠르지만 언제 틀릴지 모릅니다. 언어 모델과 사람은 더 믿을 만하지만 모든 건을 맡기기에는 비싸고 느립니다. 흔한 절충은 모델이 «확신한다»고 할 때만 믿는 것인데, 모델은 틀릴 때도 확신합니다.

HoneAI 는 모델의 자신감 대신 실제로 맞힌 기록을 봅니다. 그리고 답마다 누가, 어떤 자격으로 답했는지를 붙여 둡니다.

## 무엇을 잘하나

**가볍게 붙습니다.** 핵심 패키지 `HoneAI.Core` 는 외부 패키지를 쓰지 않습니다. 모델 서버에는 SDK 참조가 아니라 HTTP 로 닿으므로, 서버를 바꿔도 앱의 의존성은 그대로입니다. 1.0 이전이라 API 는 바뀔 수 있지만, 답과 출처를 나르는 바탕 계약만은 0.x 안에서 더하기만 하도록 테스트가 지킵니다.

**사람을 기다리는 일이 프로세스에 묶이지 않습니다.** 검토는 메모리 속의 대기가 아니라 저장된 상태입니다. 한 프로세스가 열어 둔 검토를 몇 시간, 며칠 뒤 다른 프로세스에서 사람이 결정합니다. 다시 학습하고 검토하고 교체하는 단계도 하나하나 저장되어, 재시작 뒤에도 이어받은 프로세스가 끝냅니다. 이 한 바퀴 전체를 자동 테스트가 실제 MLoop 서버에 대고 돌립니다.

**근거가 얇으면 올리지 않고, 나빠지면 승인 없이 되돌립니다.** 사람 없이 근거로 승격을 정하게 하면, 새 모델과 운영 중인 모델을 같은 정답으로 채점해 행마다 짝지어 견줍니다. 근거가 모자라면 거절하고 운영 중인 모델을 그대로 둡니다. 올린 모델이 그 뒤의 기록에서 자격을 잃으면, 바꾸기 전의 모델로 되돌리는 데에는 승인이 필요 없습니다.

**모든 답의 출처가 장부로 남습니다.** 누가 왜 답했는지를 줄 단위 파일에 덧붙여만 쓰는 감사 기록이 들어 있습니다. 옛 판이 쓴 기록도 지금의 형식으로 읽히고, 쓰다가 끊긴 줄은 건너뜁니다.

## 어떻게 작동하나

아래 그림에서 볼 것은 답이 올라가는 두 가지 까닭입니다. 자격이 아직 없거나, 놓치면 안 되는 답이거나. 놓치면 안 되는 답은 언제나 맨 위층까지 갑니다.

```mermaid 그림 1. 결정은 싼 층에서 시작해 필요한 만큼만 올라갑니다. 어느 층에서 끝나든 답에는 출처가 붙습니다.
flowchart TD
  A([들어온 건]) --> M[싼 층<br/>모델 · 규칙]
  M -- 맡은 종류 --> R([답 + 출처])
  M -- 자격 없음 ·<br/>놓치면 안 됨 --> T[비싼 층<br/>언어 모델]
  T -- 맡은 종류 --> R
  T -- 자격 없음 ·<br/>놓치면 안 됨 --> H[맨 위층<br/>사람]
  H --> R
```

자격은 모델 전체가 아니라 **일의 종류마다** 따로 얻습니다. 같은 모델이 A 라인은 맡고 B 라인은 아직 지켜보는 중일 수 있습니다. 상태는 셋입니다.

| 상태 | 싼 층이 하는 일 |
|---|---|
| 그림자 | 답을 적어만 둡니다. 결정은 위층이 합니다 |
| 활동 | 맡은 종류에 답합니다. 자주 다시 확인받습니다 |
| 안정 | 계속 답합니다. 확인은 약속한 품질을 지키는 데 필요한 만큼만 받습니다 |

처음 맡길 근거는 그림자일 때 적어 둔 답과 위층의 결정을 견주어 얻습니다. 맡긴 뒤에는 **눈가림 재확인**으로 지켜봅니다. 싼 층이 끝낸 결정의 일부를 뽑아, 위층이 그 답을 모르는 채 다시 판단합니다. 뽑힐 확률은 위층이 답하기 전에 기록합니다. 그래서 일부만 보고도 전체가 얼마나 맞는지 치우치지 않게 셈할 수 있습니다. 확률은 0 이 되지 않으므로, 조용한 곳의 첫 실수도 눈에 띌 수 있습니다.

위층이 확인한 답은 싼 층의 다음 학습 자료가 됩니다. [MLoop](https://github.com/iyulab/MLoop) 로 만든 모델이라면 이 자료로 다시 학습하고 검토를 거쳐 교체하는 것까지 이어집니다.

## 세 가지 원칙

<div class="principles">
<div><b>출처 없는 답은 만들 수 없다</b>모든 답에는 어느 층이, 어떤 상태에서, 어느 정책에 따라 답했는지가 붙습니다. 빠뜨리면 프로그램이 컴파일되지 않습니다.</div>
<div><b>좁히는 것은 자동, 넓히는 것은 근거로</b>품질이 떨어진 것이 보이면 맡긴 일을 바로 거둡니다. 다시 맡기는 일은 정한 기간이 끝날 때 근거를 보고 하며, 기본 설정에서는 사람의 승인을 기다립니다.</div>
<div><b>누구도 정답 그 자체는 아니다</b>맨 위층의 사람과 언어 모델도 정답을 아는 문제를 섞어 재어 봅니다. 사람의 기록은 익명으로 두고, 시스템을 맞추는 데만 쓰도록 설계했습니다.</div>
</div>

## 어디에 쓰나

품질 검사, 로그 분류, 예지 보전처럼 비슷한 판단을 많이 반복하는데 드물게 놓치면 안 되는 것이 섞인 일을 겨냥합니다. 무엇이 «놓치면 안 되는 답»인지, 얼마나 맞아야 맡길지는 쓰는 쪽이 정합니다.

모델을 학습하거나 언어 모델을 제공하는 일은 하지 않습니다. 이미 가진 모델과 규칙, 언어 모델, 사람을 한 줄로 세우는 일을 맡습니다.

## 시작하기

.NET 10 이상의 콘솔 프로젝트에 패키지를 더합니다.

```
dotnet add package HoneAI.Core
```

규칙 하나와 사람 하나로 만든 가장 작은 사다리입니다.

```
using HoneAI;
using HoneAI.Routing;

var rule = Judge.From<string, string>(
    new Tier { Id = "rule", Kind = JudgeKind.System1, Version = "1", CostRank = 1 },
    (text, _, _) => ValueTask.FromResult(JudgeVerdict<string>.Answer(
        text.Contains("crack") ? "defect" : "normal")));

var person = Judge.From<string, string>(
    new Tier { Id = "person", Kind = JudgeKind.Human, Version = "1", CostRank = 2 },
    (text, _, _) =>
    {
        Console.Write($"{text} — normal / defect? ");
        return ValueTask.FromResult(JudgeVerdict<string>.Answer(Console.ReadLine()!));
    });

var router = new TieredRouter<string, string>(
    [rule, person],
    SettlementPolicy.Categorical(settleable: ["normal"], mustCatch: ["defect"]),
    SliceKey.From<string>("v1", _ => "line-a"),
    decisionIdOf: text => text,
    snapshot: () => null);

var decision = await router.DecideAsync("smooth surface");
foreach (var step in decision.Steps)
    Console.WriteLine($"{step.Tier.Id}: {step.Verdict.Value} ({step.Outcome})");
Console.WriteLine($"{decision.Prediction.Value} by {decision.Prediction.Provenance.TierId}");
```

실행하면 규칙이 이미 «normal» 이라고 답했는데도 사람에게 묻습니다. 아직 아무 자격도 주지 않았기 때문입니다(`snapshot: () => null`). 규칙의 답은 그림자로 기록되어 자격을 따질 근거가 됩니다. 자격을 주고 거두는 방법은 리포지토리의 안내에 있습니다. 아직 1.0 이전이라 판이 바뀔 때 코드를 고쳐야 할 수 있습니다.
