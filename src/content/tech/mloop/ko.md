---
id: mloop
lang: ko
approved: 2026-12-17
dek: "자기 데이터와 자기 컴퓨터만으로 모델을 학습해 서비스하고, 현장에서 틀린 답을 증거로 알아채 다시 배우는 고리를 명령 몇 개로 닫는 도구입니다."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/MLoop#readme"
  - label: "헌법(무엇이고 무엇이 아닌가)"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/CONSTITUTION.md"
  - label: "가이드"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/GUIDE.md"
related_tech: [honeai]
---

가게 주인이 지난 몇 해의 판매 기록을 표로 갖고 있다고 해 봅시다. 다음 달에 무엇이 얼마나 팔릴지 알고 싶지만 데이터 과학자를 둘 형편은 아닙니다. MLoop 는 그 표를 폴더에 넣고 명령 하나를 치면, 여러 학습 방법을 스스로 시험해 가장 잘 맞는 예측 모델을 골라 줍니다.

모델을 만드는 것으로 끝나지 않습니다. 현장에 나간 모델은 틀리기 시작합니다 — 손님이 바뀌고 계절이 바뀝니다. MLoop 는 서비스 중인 모델의 답을 기록하고, 실제 결과와 견주어 무엇이 달라졌는지 알려 주고, 다시 학습한 모델을 같은 데이터로 옛 모델과 비교해 나은 쪽만 올립니다. 이 한 바퀴를 한 사람이, 설치한 도구만으로 돌리게 하는 것이 MLoop 의 목표입니다.

## 무엇을 푸나

예측 모델 하나를 현장에 내보내려면 보통 데이터 준비 · 모델 선택 · 학습 · 배포까지 여러 도구와 사람이 필요합니다. MLoop 는 .NET SDK 하나로 이 과정을 `init` → `train` → `predict` 세 명령으로 줄입니다. Microsoft 의 ML.NET 위에 지었고, 중단된 ML.NET CLI 의 빈자리를 채웁니다.

## 어떻게 작동하나

아래 그림에서 볼 것은 학습이 한 번으로 끝나지 않는다는 점입니다.

```declart 그림 1. MLoop 가 닫는 고리. 서비스 중인 모델의 답에서 다시 배우고, 같은 데이터로 비교해 관문을 넘은 모델만 올립니다.
kind = "flow"
view = "cycle"

[[items]]
label = "서비스"
emphasis = "primary"

[[items]]
label = "답과 결과 기록"

[[items]]
label = "변화 · 표본"

[[items]]
label = "다시 학습"

[[items]]
label = "같은 행 비교"

[[items]]
label = "관문"

[[items]]
label = "승격"

[[items]]
label = "되돌리기"
```

학습은 ML.NET 의 여러 학습기를 탐색하고, 데이터를 여러 몫으로 나눠 매긴 점수로 가장 좋은 것을 고릅니다. 서비스는 명령줄 · HTTP · MCP 어느 쪽에서나 같은 명령을 부르고, 기록된 답과 실제 결과가 쌓이면 어떤 입력 열이 움직였는지(`drift`)와 다시 학습할 때인지(`trigger check`)를 명령이 알려 줍니다. 그림의 고리는 이 명령들이 같은 폴더의 파일을 읽고 쓰기 때문에 이어집니다.

## 세 가지 원칙

<div class="principles">
<div><b>상태는 파일이다</b>프로젝트는 폴더 하나입니다. 설정 · 실험 · 운영 모델 · 기록 · 피드백이 사람이 읽는 파일이라 비교하고 git 에 커밋할 수 있습니다. 데이터베이스가 없습니다.</div>
<div><b>조용히 틀린 답이 가장 나쁜 결함이다</b>확신할 수 없으면 답하지 않고 다음에 할 일을 말합니다. 예를 들어 텍스트 학습기는 Latin-1 범위의 글자만 읽기 때문에, 한 열에서 글자의 절반 넘게를 잃으면 학습을 시작하지 않고 그 열을 대신 읽을 방법을 알려 줍니다.</div>
<div><b>명령 하나는 시작하고, 한 가지를 하고, 끝난다</b>상주하는 서비스가 없습니다. 모델을 HTTP 로 내놓는 <code>mloop serve</code> 만 같은 파일 위에서 도는 선택적 서버입니다.</div>
</div>

## 어디에 쓰나

| 데이터 | 할 수 있는 일 |
|---|---|
| 표 | 분류 · 회귀 · 순위 · 추천, 정답 없이 이상 탐지 · 군집 |
| 시계열 | 예측 · 이상 탐지 |
| 이미지 | 분류 · 물체 검출 · 정상 사진만으로 이상 점수 |
| 텍스트 | 분류 · 문장 유사도 · 개체명 · 질의응답 |

모두 열여섯 가지 작업입니다. 표 작업은 도구에 들어 있고, 이미지와 텍스트 작업은 필요할 때 런타임을 내려받습니다. 에이전트는 사람이 치는 것과 같은 명령을 MCP · `--json` · HTTP 로 부릅니다 — 생성한 코드를 실행하지 않고 언어 모델 키도 필요 없습니다.

## 시작하기

```
dotnet tool install --global mloop
mloop init my-ml-project --task regression
cd my-ml-project
mloop train datasets/train.csv --label price --time 60
mloop predict
```

설치 방법 · 작업별 명령 · 측정된 한계는 리포지토리의 안내에 있습니다.
