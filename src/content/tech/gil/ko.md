---
id: gil
lang: ko
dek: "사람이 확정한 과거 기록을 백테스트해 폼 필드의 자동 완성 임계값을 정하고, 약속한 정확도가 지켜지는지 모니터링하는 라이브러리입니다."
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/gil#readme"
  - label: "확정 기록의 형식"
    url: "https://github.com/iyulab/gil/blob/main/docs/settled-records.md"
  - label: "변경 로그"
    url: "https://github.com/iyulab/gil/blob/main/CHANGELOG.md"
related_tech: [lowline]
approved: 2026-12-19
---

장애 접수증에는 보통 «담당 팀» 필드가 있습니다. 요약에 VPN이라는 말이 있으면 담당은 대개 네트워크 팀이고, 접수하는 사람은 그 필드를 거의 생각하지 않고 채웁니다. 지난 접수증 수천 장에 같은 답이 적혀 있으니 컴퓨터가 대신 채워도 될 것 같습니다.

막상 하려면 두 가지가 걸립니다. 팀은 생기고 없어지며 고장 코드는 수백 가지라, 클래스를 미리 다 정의해 둘 수 없습니다. 더 큰 문제는 자동으로 채운 값이 얼마나 맞을지 모른 채 쓰기 시작해야 한다는 것입니다. 열에 아홉이 맞으면 쓸 만하고 열에 여섯이면 없는 것이 낫습니다.

저희는 이 일을 하는 라이브러리를 만들어 [Gil](https://github.com/iyulab/gil)이라는 이름으로 공개했습니다. 따로 학습시킨 모델 없이, 사람들이 확정해 둔 기록만으로 값을 예측합니다. 신뢰도가 낮으면 답하지 않고, 답할 때는 예상 정확도를 함께 반환합니다.

## 과거 기록으로 백테스트합니다

빈 필드를 채울 때는 먼저 다른 필드의 같은 값과 함께 확정된 답이 있는지 봅니다. 구성 요소가 VPN인 접수증이 계속 네트워크 팀으로 갔다면 그것이 근거입니다. 그런 조합이 없으면 지금 접수증과 텍스트 유사도가 가장 높은 과거 접수증들을 찾아 다수결로 정합니다.

```mermaid 그림 1. 새 기록의 빈 필드는 두 단계의 근거를 순서대로 거칩니다. 어느 단계도 임계값을 넘지 못하면 사람이 정하고, 그 결정이 다음 근거가 됩니다.
flowchart TD
  A([새 기록의 빈 필드]) --> K[같은 값 조합의<br/>확정 기록]
  K -- 임계값 통과 --> R([자동 완성 값 + 근거])
  K -- 미달 --> S[유사 확정 기록]
  S -- 임계값 통과 --> R
  S -- 미달 --> H[사람이 입력]
  H --> M[(확정 기록)]
  R --> M
```

어느 쪽이든 답을 내기 위한 최소 점수, 곧 임계값을 넘어야 답이 됩니다. 이 임계값은 사람이 감으로 정하지 않습니다. 원하는 정확도를 0.9로 정해 주면, 저장된 기록을 확정된 순서대로 처음부터 리플레이합니다. 과거 데이터로 전략을 검증하는 백테스트와 같습니다. 천 번째 기록을 예측할 때는 앞의 999건만 보고 답합니다. 그렇게 끝까지 돌려 보면 임계값을 어디에 두었을 때 열에 아홉이 맞았는지 알 수 있습니다. 테스트 세트를 따로 떼어 둘 필요가 없고, 기록이 쌓이면 다시 돌려 임계값을 업데이트합니다.

약속하는 정확도는 이 백테스트 결과보다 조금 낮춰 잡습니다. 샘플 수가 적으면 우연히 높게 나올 수도 있어서, 신뢰구간의 하한을 씁니다.

공개된 생물 시료 기록으로 다른 방법과 비교해 보았습니다. 시료의 설명 필드를 채워 주는 기존 추천 방식(CEDAR의 연관규칙)을 공개 소스에서 다시 구현하고, 같은 정보만 주어 11,347건을 풀게 했습니다. 목표 정확도가 0.9일 때 기존 방식은 160건에 답해 82.5%를 맞혔고, 저희 쪽은 1,065건에 답해 95.6%를 맞혔습니다. 데이터셋 하나에서 0.8.0 버전으로 측정한 결과이고, 저희 설정 가운데 다른 하나는 0.9에 닿지 못했습니다. 다시 돌리는 방법은 [벤치마크 문서](https://github.com/iyulab/gil/tree/main/benchmarks/biosample)에 있습니다.

## 자기 출력으로 학습하는 피드백 루프

이런 자동 완성을 오래 쓰면 기록 속에 시스템이 채운 값이 섞입니다. 그 값을 다시 근거로 삼으면 피드백 루프가 생깁니다. 한 번 틀리게 채운 값이 다음 답의 근거가 되고, 같은 답이 늘어나면서 틀린 답의 신뢰도가 점점 올라갑니다. 실제로 맞은 것이 아니라 자기 답을 다시 근거로 센 것뿐입니다.

그래서 사람이 확인하지 않은 값은 저장은 하되 근거로 쓰지 않습니다. 여기까지는 간단합니다. 어려운 것은 그다음입니다. 신뢰도가 높은 건은 시스템이 자동으로 채우고 애매한 건만 사람에게 넘기면, 사람이 확정하는 기록은 어려운 것뿐입니다. 이 기록으로 성능을 평가하면 선택 편향 때문에 실제보다 못해 보이고, 자동으로 채운 쉬운 건에서 정말 맞고 있는지는 아무도 모르게 됩니다.

이 문제를 풀기 위해 자동으로 채운 건에서도 일부를 무작위로 샘플링해 사람이 다시 정하게 하는 장치를 두었습니다. 뽑힌 사람에게는 이미 채워진 값을 보여 주지 않습니다. 뽑을 확률은 미리 정해 기록합니다. 20건에 1건을 뽑았다면 뽑힌 한 건을 20건 몫으로 세어, 보지 않은 나머지까지 편향 없이 추정할 수 있습니다(역확률 가중). 여론조사에서 적게 뽑힌 집단에 가중치를 주는 것과 같은 방식입니다.

그래도 막지 못하는 것이 있습니다. 약속은 지난 기록에서 나오므로, 세상이 바뀌면 깨집니다. 가장 심한 경우가 분류 코드의 번호가 새로 매겨지는 때입니다. 저희가 공개 데이터로 측정해 보니 0.94라던 정확도가 [번호가 바뀐 직후 0.44로 떨어졌습니다](/research/code-list-revision/). 그래서 답마다 그때 약속한 정확도를 함께 로깅해 두고, 나중에 실제로 맞은 비율과 나란히 집계하도록 했습니다. 약속이 깨지는 것을 막지는 못해도 깨졌다는 사실은 숫자로 남습니다.

이름이나 자유 서술처럼 지난 기록으로 정할 수 없는 필드에는 쓸모가 없습니다. 자기 데이터에 맞는지는 백테스트를 먼저 돌려 보면 알 수 있습니다.

## 써 보려면

.NET 프로젝트에는 `Gil`, Python에는 `iyulab-gil` 패키지를 더합니다. 코어는 Rust로 작성되어 패키지 안에 들어 있습니다.

```
dotnet add package Gil
```

확정된 기록 세 건으로 담당 팀을 채우는 예입니다. VPN에는 네트워크 팀이라고 답하고, 본 적 없는 프린터에는 답하지 않습니다.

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

여기서는 임계값을 손으로 적었습니다. 백테스트로 임계값을 자동 튜닝하는 방법은 저장소 문서에 있습니다. 아직 초기 단계라 버전이 바뀔 때 코드를 고쳐야 할 수 있습니다.
