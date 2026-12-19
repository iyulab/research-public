---
id: gil
lang: ko
dek: "사람들이 이미 확정한 기록을 순서대로 다시 돌려 보고, 양식의 빈칸에 넣을 값을 얼마나 믿고 제안할지 정한 뒤 그 약속이 지켜졌는지 세는 라이브러리입니다."
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/gil#readme"
  - label: "확정 기록의 형식"
    url: "https://github.com/iyulab/gil/blob/main/docs/settled-records.md"
  - label: "변경 기록"
    url: "https://github.com/iyulab/gil/blob/main/CHANGELOG.md"
approved: 2026-12-19
---

민원 창구에 오래 앉은 직원은 접수증의 «담당 부서» 칸을 거의 보지도 않고 채웁니다. 비슷한 건을 수백 번 처리했기 때문입니다. 처음 보는 종류의 건이 오면 그 직원도 칸을 비워 두고 선임에게 묻습니다. 잘하는 직원은 많이 아는 사람이기 전에, 아는 것과 모르는 것을 가르는 사람입니다.

Gil 은 이 감각을 소프트웨어에 옮긴 라이브러리입니다. 사람들이 지금까지 확정한 기록에서 빈칸의 값을 제안하고, 근거가 모자라면 답하지 않습니다. 그리고 «이만큼은 맞을 것» 이라고 한 약속이 그 뒤의 기록에서 지켜졌는지 셉니다.

## 무엇을 푸나

장애 접수, 서비스 요청, 정비 보고서처럼 같은 양식을 되풀이해 채우는 일이 있습니다. 어떤 칸은 사람이 직접 적고, 어떤 칸은 적힌 내용이 거의 정해 줍니다. 요약에 «VPN» 이 있으면 담당은 대개 네트워크 팀입니다.

이런 칸을 자동으로 채우려 할 때 어려운 점은 둘입니다. 고를 값을 미리 다 적어 둘 수 없습니다. 팀은 생기고 없어지고, 고장 코드는 수백 가지입니다. 그리고 자동으로 채운 값이 얼마나 맞을지를 쓰기 전에 알아야 합니다.

Gil 은 따로 학습시킨 모델 없이, 저장된 확정 기록만으로 두 가지를 다룹니다. 값은 기록에서 나오므로 목록을 미리 정할 필요가 없습니다. 얼마나 맞을지는 그 기록을 다시 돌려 보아 잽니다.

## 어떻게 작동하나

아래 그림에서 볼 것은 답이 «믿는 답» 과 «사람이 정함» 으로 갈리는 자리입니다. 근거의 층마다 문턱이 있고, 문턱을 넘은 답만 믿는 답이 됩니다.

```mermaid 그림 1. 새 기록의 빈칸은 근거의 층을 차례로 지납니다. 어느 층도 문턱을 넘지 못하면 사람이 정하고, 그 결정이 다음 기억이 됩니다.
flowchart TD
  A([새 기록의 빈칸]) --> K[함께 확정된 값]
  K -- 문턱 넘음 --> R([믿는 답 + 근거])
  K -- 못 넘음 --> S[비슷한 확정 기록]
  S -- 문턱 넘음 --> R
  S -- 못 넘음 --> H[사람이 정함]
  H --> M[(확정 기록)]
  R --> M
```

근거의 층은 둘입니다.

| 층 | 무엇을 보나 |
|---|---|
| 함께 확정된 값 | 다른 칸의 같은 값과 함께 확정됐던 값. 최근 것에 더 무게를 둡니다 |
| 비슷한 확정 기록 | 지금 채우는 기록과 가장 닮은 확정 기록들의 투표. 모델 없이 글자로 견줍니다 |

두 층 모두 근거가 없으면 Gil 바깥의 판정자에게 물을 수 있습니다. 임베딩 모델, 분류기, 규칙 엔진 가운데 무엇이든 그 자리에 꽂습니다(이 부분은 아직 실험 단계입니다).

문턱은 사람이 감으로 정하지 않습니다. 원하는 정밀도를 정해 주면, Gil 이 저장된 기록을 **확정된 순서대로 다시 돌려 봅니다**. 기록 하나하나에 대해 «그때 이 문턱이었다면 답했을까, 맞았을까» 를 따져, 목표를 지키는 문턱을 층마다 고릅니다. 그렇게 고른 문턱에는 약속이 붙습니다. 믿는 답이 얼마나 맞을지에 대한 수치입니다.

기록이 쌓이면 맞는 문턱도 움직입니다. Gil 은 확정 기록이 늘거나 줄어 고른 문턱이 더는 유효하지 않을 때를 알려 주고, 애플리케이션은 그때 다시 고르게 합니다. 답할 때 보여 준 값과 약속은 기록에 함께 남으므로, 약속한 정밀도와 실제로 맞은 비율을 나란히 놓고 볼 수 있습니다.

## 세 가지 원칙

<div class="principles">
<div><b>답하지 않는 것도 답이다</b>빈칸으로 남은 값은 실패가 아닙니다. 지금까지 확정된 기록이 그 칸을 아직 정해 주지 못한다는 기록이고, 그 칸은 사람이 계속 정합니다. 문턱에 못 미친 값도 «믿지 않는 추측» 으로는 보여 줄 수 있습니다.</div>
<div><b>약속은 지켰는지 센다</b>약속은 다시 돌려 본 기록에서 나온 수치이고, 다가올 기록에 대한 보증이 아닙니다. 그래서 답마다 그때의 약속을 남기고, 뒤따르는 기록에서 실제로 맞은 비율을 그 옆에 셉니다.</div>
<div><b>사람이 정한 것만 배운다</b>사람이 받아들이거나 고친 값은 다음 기억이 됩니다. 사람을 거치지 않고 애플리케이션이 채워 넣은 값은 기록에는 남지만, 기억은 그 값에서 배우지 않습니다.</div>
</div>

## 어디에 쓰나

되풀이해 채우는 양식, 그 가운데 사람이 마지막에 확정한 값을 보관하는 양식에 맞습니다. 메시지를 어느 팀으로 보낼지, 한 문장이 어떤 의도인지처럼 글 하나가 분류를 정하는 일도 같은 모양입니다.

맞지 않는 곳도 분명합니다. 기록된 어떤 것도 정해 주지 않는 칸(새 이름, 자유 서술)에는 쓸 수 없습니다. 아무도 값을 확정하지 않는 양식에서는 기억이 비어 있습니다. 여러 모델 가운데 하나를 고르는 일은 라우터의 몫입니다.

정밀도 약속이 어디에서 깨질 수 있는지는 공개 데이터로 재어 두었습니다. 분류 코드의 번호가 새로 매겨질 때의 측정은 [코드 목록이 개정될 때 기억을 이어 가면 정밀도 약속이 깨진다](/research/code-list-revision/)에서 읽을 수 있습니다. 자기 기록에 쓰기 전에 그 기록으로 먼저 재어 보기를 권합니다.

## 시작하기

.NET 콘솔 프로젝트에 패키지를 더합니다. 핵심은 Rust 로 짜여 패키지 안에 들어 있고, 다른 패키지는 필요하지 않습니다. Python 에서는 `iyulab-gil` 로 같은 핵심을 씁니다.

```
dotnet add package Gil
```

확정 기록 세 줄로 «담당 팀» 칸을 채워 보는 가장 작은 예입니다.

```
using Gil;

using var schema = new Schema("ticket",
[
    new AttributeDefinition("component", AttributeRole.Observed),
    new AttributeDefinition("team", AttributeRole.Decided) { KeyThreshold = 0.6 },
]);

// What people settled so far: one line per settlement, oldest first.
var lines = string.Join('\n',
    """{"id":"t1","settled_at":"2026-01-05T09:00:00Z","values":{"component":"vpn","team":"network"},"settlements":{"team":"Enter"}}""",
    """{"id":"t2","settled_at":"2026-01-06T09:00:00Z","values":{"component":"vpn","team":"network"},"settlements":{"team":"Enter"}}""",
    """{"id":"t3","settled_at":"2026-01-07T09:00:00Z","values":{"component":"invoice","team":"billing"},"settlements":{"team":"Enter"}}""");

using var decider = new Decider();
using var saved = SettledRecords.FromJsonLines(lines);
decider.Put(schema, saved);

foreach (var component in new[] { "vpn", "printer" })
{
    using var ticket = OpenRecord.Open(schema, "new-" + component, DateTimeOffset.UtcNow);
    var team = ticket.Observe(decider, "component", component).Single(a => a.Attribute == "team");
    Console.WriteLine(team.Answered
        ? $"{component}: {team.Candidates[0].Value} (from {team.Source})"
        : $"{component}: no answer — a person decides");
}
```

실행하면 `vpn` 에는 `network` 라고 답하고, 본 적 없는 `printer` 에는 답하지 않습니다. 여기서는 문턱을 손으로 적었습니다. 기록이 쌓이면 다시 돌려 보아 문턱을 고르는 방법은 리포지토리의 안내에 있습니다. 아직 초기 단계라 판이 바뀔 때 코드를 고쳐야 할 수 있고, 바뀐 것과 할 일은 변경 기록에 적힙니다.
