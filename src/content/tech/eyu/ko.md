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

인사 명부에는 «김민지» 가 있고, 메일 목록에는 «Minji Kim» 이 있습니다. 작업 지시서의 검토자 칸에는 «Kim Minji» 라고 적혀 있습니다. 사람은 세 기록을 보고 한 사람이라는 것을 금방 알아봅니다. 컴퓨터에게는 글자가 다른 세 줄일 뿐입니다.

AI 에게 회사 일을 물으려면 이 세 줄이 먼저 이어져야 합니다. «김민지가 검토한 작업이 무엇인가» 에 답하려면, 누가 누구이고 무엇이 무엇과 이어지는지가 정리돼 있어야 하기 때문입니다. 이 기술은 그 정리를 언어 모델에게 맡기되, 모델이 말한 것마다 근거를 달게 합니다.

## 무엇을 푸나

기록에서 대상과 관계를 뽑는 일은 언어 모델이 잘합니다. 문제는 그럴듯하게 틀린다는 것입니다. 없는 관계를 만들거나 이름이 같은 두 사람을 하나로 합쳐도 답은 똑같이 자신 있어 보입니다. 이렇게 섞여 들어간 틀린 관계는 그 위에 쌓인 모든 답을 틀리게 합니다.

그래서 **모델의 답을 결론이 아니라 제안으로** 받습니다. 제안에는 어느 기록을 보고 한 말인지가 붙습니다. 사람은 그 기록을 열어 맞는지 봅니다. 근거가 없는 주장은 답의 형식에 담을 자리가 없습니다.

## 무엇을 잘하나

**모델이 근거를 지어내면 답 전체를 돌려보냅니다.** 받은 적 없는 기록을 근거로 든 답은 하나만 섞여 있어도 통째로 거절합니다. 하나를 지어냈다면 나머지도 믿을 수 없기 때문입니다. 실제 모델로 두 분야의 기록과 한국어 회사 소개 문서를 재어 보니, 인용한 기록은 모두 실제로 건네받은 것이었습니다. 이 검사는 근거가 실제로 있는지를 봅니다. 근거의 내용이 주장과 맞는지는 사람이 볼 몫입니다.

**버린 것도 알려 줍니다.** 이름이 빠졌거나 이미 정해진 규칙과 어긋나는 제안은 빼고, 무엇을 왜 뺐는지 목록으로 돌려줍니다. 말없이 사라지는 것이 없습니다.

**같은 사람을 알아보는 일은 모델 없이도 합니다.** 이름, 전화번호, 도시 같은 칸이 얼마나 드물게 겹치는지를 세어 같은 대상인지 셈합니다. 가상의 인물 기록으로 만든 공개 자료 Febrl 에서 같은 사람끼리 묶은 정확도(B-cubed F1)는 0.99–1.00 이었습니다. 주민번호 같은 고유 번호와 생년월일을 빼고 잰 값도 0.99 를 넘습니다. 셈으로 가릴 수 없는 쌍만 모델이나 사람에게 넘깁니다.

**종류의 상하 관계를 읽어 냅니다.** «유압 프레스는 프레스의 한 종류» 같은 관계를 글에서 찾아 제안합니다. 공개 과제 LLMs4OL 2026 의 시험 묶음 1,799건에서 정밀도 0.92, 재현율 0.79 였습니다. 과제에 맞춘 예시나 지시를 주지 않고, 직접 띄울 수 있는 공개 모델(qwen3.8-27b)로 잰 값입니다.

**사람이 정한 것이 언제나 이깁니다.** 이미 정해 둔 종류와 관계는 모델이 바꾸지 못합니다. 모델은 아무도 정하지 않은 자리만 채웁니다.

## 어떻게 작동하나

그림에서 볼 것은 가운데의 검사입니다. 모델의 답은 이 검사를 지나야 제안이 되고, 제안은 다시 확신의 정도에 따라 갈립니다.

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

이 기술의 이름은 Eyu 입니다. «이유» 를 그대로 옮긴 이름으로, 데이터가 왜 그런 모양인지를 밝혀 적는다는 뜻입니다. .NET 프로그램에 넣어 쓰는 라이브러리이고, 코드는 공개돼 있습니다.

기록은 부르는 쪽이 건네줍니다. 스스로 다른 시스템에 접속해 가져오지 않고, 결과를 저장하지도 않으며, 제안을 직접 적용하는 일도 없습니다. 어느 정도의 확신이면 그대로 적용하고 어느 정도면 사람이 볼지는 쓰는 쪽이 정합니다. 모델이 스스로 매긴 확신은 그대로 믿을 것이 못 되므로, 기본값을 두지 않고 자기 기록으로 맞춰 보고 정하게 했습니다.

앞서 알아낸 대상은 다음에 부를 때 함께 건넬 수 있습니다. 그러면 새 기록이 이미 아는 대상의 것인지부터 봅니다. 결과는 지식을 적는 웹 표준인 OWL 형식으로 내보낼 수 있고, 근거와 확신의 정도도 함께 적힙니다.

## 세 가지 원칙

<div class="principles">
<div><b>근거 없이는 말하지 않는다</b>모든 주장은 건네받은 기록을 가리킵니다. 가리킬 수 없으면 주장이 되지 못합니다.</div>
<div><b>정해진 것이 먼저다</b>사람이 정한 종류와 관계는 그대로 두고, 비어 있는 자리만 제안합니다.</div>
<div><b>제안하고, 적용하지 않는다</b>받아들일지는 쓰는 쪽과 사람이 정합니다.</div>
</div>

## 어디에 쓰나

여러 시스템에 흩어진 고객 · 직원 · 설비 기록을 하나로 잇거나, 문서와 표에서 업무의 대상과 관계를 뽑아 AI 가 참고할 지식의 초안을 만드는 일에 맞습니다. 새로 들어온 사람이 이미 등록된 사람인지 묻는 일은 모델 없이도 됩니다. [먼저 쌓아 둔 기록](/technology/formbase/)을 읽어 오는 연결도 함께 제공합니다. 업무에 어떤 대상이 있는지를 사람이 먼저 정리하는 방법은 [업무의 맥락을 잃지 않는 시스템 설계](/technology/formology/)에서 다룹니다.

이렇게 정리한 지식에서 AI 에게 출처가 달린 사실만 건네는 층도 짓고 있습니다. 답을 찾지 못하면 어디서 멈췄는지를 말하도록 설계했고, saem 이라는 이름으로 [코드를 공개](https://github.com/iyulab/saem)했습니다. 아직 초기 구현이라 만든 자료로만 돌려 보았고, 설치용으로 내놓은 판은 없습니다.

알아 둘 경계도 있습니다. 같은 기록을 두 번 물으면 답이 다를 수 있어, 제안은 검토를 거쳐 쓰는 것이 맞습니다. 상품 이름이나 긴 글처럼 표현이 제각각인 자료는 셈만으로 가리기 어려워 대부분 모델에게 넘어갑니다. 문장에서 정해진 관계를 뽑는 공개 과제에서는 영화 분야가 기준선보다 높고(0.35 대 0.28) 스포츠 분야가 낮았습니다(0.22 대 0.50). 실제 업무 기록에서 사람이 채점한 정확도는 아직 없습니다. 아직 1.0 이전이고 MIT 라이선스입니다.

## 시작하기

```
dotnet add package Eyu.Core --version 0.25.2
```

모델 없이, 새로 들어온 기록 하나가 이미 아는 사람의 것인지 묻는 예입니다.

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

이름과 전화번호와 도시가 모두 같은 `c-1` 은 같은 사람(`Match`)으로 나옵니다. 도시만 같은 `c-3` 과 이름만 같은 `c-4` 는 사람이 볼 쌍(`GrayZone`)으로 남고, 겹치는 칸이 없는 `c-2` 는 빠집니다. 모델을 붙여 관계까지 제안받는 예는 README 에 있습니다.
