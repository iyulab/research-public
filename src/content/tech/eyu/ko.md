---
id: eyu
lang: ko
dek: "여러 곳에 다르게 적힌 기록에서 같은 사람과 같은 물건을 알아보고, 서로 어떤 관계인지 제안합니다. 제안마다 근거가 된 기록이 붙고, 근거를 댈 수 없는 제안은 만들어지지 않습니다."
approved: 2026-12-23
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/Eyu#readme"
  - label: "측정 결과와 범위"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/status.md"
  - label: "기록 연결 벤치마크"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/linkage-benchmark.md"
  - label: "설계 철학"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/philosophy.md"
related_tech: [formology, formbase, fluxindex, legateai]
---

인사 명부에는 «김민지»가 있고 메일 목록에는 «Minji Kim»이 있습니다. 작업 지시서의 검토자 칸에는 «Kim Minji»라고 적혀 있습니다. 사람은 세 기록을 보고 같은 사람이겠거니 합니다. 컴퓨터에게는 서로 다른 글자 세 줄입니다.

AI에게 «김민지가 검토한 작업을 모두 찾아 줘»라고 하려면 이 셋이 먼저 이어져 있어야 합니다. 누가 누구이고 무엇이 무엇과 이어지는지를 정리하는 일은 언어 모델이 꽤 잘합니다. 다만 그럴듯하게 틀립니다. 없는 관계를 만들어 내거나 이름이 같은 두 사람을 하나로 합쳐 놓고도 말투는 똑같이 자신 있습니다. 한번 섞여 들어간 틀린 관계는 그 위에 쌓이는 모든 답을 틀리게 합니다.

저희가 공개한 [Eyu](https://github.com/iyulab/Eyu)는 이 정리를 돕는 .NET 라이브러리입니다. 이름은 우리말 «이유»를 그대로 옮긴 것입니다. 모델이 무엇을 말하든 어느 기록을 보고 하는 말인지를 대게 하고, 대지 못하는 말은 받지 않습니다.

## 모델에게 묻기 전에 세어 봅니다

같은 사람인지 가리는 일의 대부분은 모델 없이 할 수 있습니다. 두 기록의 칸을 견주어 겹치는 것을 세면 됩니다. 이때 무엇이 겹쳤느냐에 따라 무게가 다릅니다. 도시가 «서울»로 같은 것은 별 증거가 되지 않습니다. 서울에 사는 사람은 많습니다. 전화번호가 같으면 이야기가 다릅니다. 서로 다른 두 사람의 전화번호가 우연히 같을 일은 거의 없기 때문입니다.

이 생각을 셈으로 옮기면, 같은 사람일 때 이 칸이 겹칠 확률을 다른 사람인데 우연히 겹칠 확률로 나눈 값이 증거의 무게가 됩니다. 칸마다 이 값을 구해 합치면 두 기록이 같은 사람의 것인지를 숫자 하나로 말할 수 있습니다. 1960년대부터 인구 조사와 의료 기록을 잇는 데 써 온 방법입니다.

가상의 인물로 만든 공개 자료 Febrl에서 이 방법으로 같은 사람끼리 묶은 정확도(B-cubed F1)는 0.99에서 1.00 사이였습니다. 주민번호 같은 고유 번호와 생년월일을 빼도 0.99를 넘었습니다. 상품 이름이나 긴 설명처럼 같은 것을 저마다 다르게 적는 자료에서는 세는 것만으로 가리기 어렵습니다. 그런 쌍만 모델이나 사람에게 넘깁니다.

## 모델의 답을 받는 문

모델에게는 기록을 번호와 함께 건넵니다. 모델은 «이 둘은 같은 사람이다», «이 사람이 이 작업을 검토했다» 같은 말을 할 때마다 근거가 된 기록의 번호를 적어야 합니다. 돌아온 답에 건넨 적 없는 번호가 하나라도 있으면 답 전체를 돌려보냅니다. 근거 하나를 지어냈다면 나머지도 믿기 어렵기 때문입니다.

```mermaid 그림 1. 기록을 셈으로 먼저 견주고, 가릴 수 없는 것을 모델에게 묻습니다. 모델의 답은 근거를 확인한 뒤에야 제안이 됩니다.
flowchart TD
  R([여러 곳의 기록]) --> L[겹치는 칸을 세어<br/>같은 대상인지 견주기]
  D([이미 정해 둔<br/>종류와 관계]) --> M
  L --> M[언어 모델이<br/>대상과 관계를 말한다]
  M --> C{근거로 든 기록이<br/>실제로 있나}
  C -- 없다 --> X[답 전체를 거절]
  C -- 있다 --> P[근거가 달린 제안]
  P --> S[확신의 정도로 가르기]
  S --> A([적용 · 사람의 검토 · 초안])
```

문을 지난 답도 결론은 아니고 제안입니다. 얼마나 확실해야 그대로 적용하고 얼마면 사람이 볼지는 쓰는 쪽이 정합니다. 모델이 스스로 매긴 확신에는 기본 문턱을 두지 않았습니다. 모델의 90%가 정말 90%인지는 자기 자료로 맞춰 보기 전에는 알 수 없습니다. 사람이 이미 정해 둔 것은 모델이 바꾸지 못하고, 빼 버린 제안은 까닭과 함께 목록으로 돌려줍니다.

기록에서 «유압 프레스는 프레스의 한 종류»처럼 종류의 상하 관계를 읽어 내는 일도 합니다. 공개 과제 LLMs4OL 2026의 시험 1,799건에서 정밀도 0.92, 재현율 0.79였습니다. 직접 띄울 수 있는 공개 모델(qwen3.8-27b)로, 과제에 맞춘 예시 없이 잰 값입니다.

## 근거가 있다는 것과 근거가 맞다는 것

이 문이 확인하는 것은 근거로 든 기록이 정말 있는지입니다. 그 기록이 정말 그 주장을 뒷받침하는지는 확인하지 않습니다. 모델이 작업 지시서 17번을 가리키며 «김민지가 승인했다»고 했는데 17번을 열어 보면 «검토»라고 적혀 있을 수 있습니다. 지어낸 번호는 기계가 걸러 낼 수 있지만, 이런 어긋남은 뜻을 읽어야 보입니다. 다른 모델에게 한 번 더 확인시키는 방법도 있으나 그 모델도 같은 식으로 틀릴 수 있습니다. 지금은 사람이 그 기록을 바로 열어 볼 수 있게 하는 데까지 했습니다.

문장에서 정해진 관계를 뽑는 일은 아직 고르지 않습니다. 공개 과제로 재어 보니 영화 분야에서는 기준선보다 높았고(0.35 대 0.28) 스포츠 분야에서는 크게 낮았습니다(0.22 대 0.50). 실제 업무 기록을 사람이 채점한 정확도는 아직 없습니다. 같은 기록을 두 번 물으면 답이 달라지기도 합니다. 그래서 지식의 초안을 만드는 데 쓰고, 초안을 지식으로 올리는 일은 사람이 하는 것을 전제로 합니다.

이렇게 정리한 지식을 AI에게 건네는 쪽도 짓고 있습니다. 출처가 달린 사실만 건네고, 답을 찾지 못하면 어디서 막혔는지 말하는 층입니다. [saem](https://github.com/iyulab/saem)이라는 이름으로 코드를 공개했고, 아직 만든 자료로만 돌려 본 초기 구현입니다.

## 써 보려면

```
dotnet add package Eyu.Core --version 0.25.2
```

새로 들어온 기록이 이미 아는 사람의 것인지 모델 없이 묻는 예입니다.

```
using Eyu.Core.Linkage;
using Eyu.Core.Records;

RawRecord[] population =
[
    new("c-1", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-1234-5678", ["city"] = "Seoul" }),
    new("c-2", new Dictionary<string, string?> { ["name"] = "Lee Junho", ["phone"] = "010-2222-3333", ["city"] = "Busan" }),
    new("c-3", new Dictionary<string, string?> { ["name"] = "Park Seoyeon", ["phone"] = "010-4444-5555", ["city"] = "Seoul" }),
    new("c-4", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-9876-5432", ["city"] = "Daegu" }),
];
KnownEntity[] known = [.. population.Select(r => new KnownEntity(r.Id, r.Fields["name"]!, "Customer", [r]))];

var nonMatch = LinkagePipeline.EstimateNonMatchAgreement(population);
var parameters = FieldLinkageParameters.FromNonMatchAgreement(nonMatch, matchAgreement: 0.92, matchPrior: 0.001);

RawRecord incoming = new("new-1", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-1234-5678", ["city"] = "Seoul" });
var analysis = LinkagePipeline.Analyze([incoming], known, parameters);

foreach (var c in analysis.KnownCandidates.OrderByDescending(c => c.LogLikelihoodRatio))
    Console.WriteLine($"{c.RecordId} ~ {c.KnownEntityKey}: {c.Classification}");
```

이름과 전화번호와 도시가 모두 같은 `c-1`은 같은 사람으로 나옵니다. 이름만 같은 `c-4`와 도시만 같은 `c-3`은 사람이 볼 쌍으로 남고, 겹치는 칸이 없는 `c-2`는 빠집니다. 모델을 붙이는 예는 README에 있습니다. 아직 1.0 이전입니다.
