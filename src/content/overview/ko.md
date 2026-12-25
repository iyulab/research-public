---
lang: ko
title: "흩어진 기록에서 믿고 맡길 판단까지"
lead: "회사에는 이미 많은 것이 쌓여 있습니다. 파일로 남은 보고서, 화면에 입력한 값, 표로 정리한 실적. 이유랩은 이것을 기계가 다룰 수 있는 데이터로 모으고, 거기서 예측과 계획과 지식을 얻고, 그 답을 어디까지 맡길지 사람이 정하게 하는 기술을 만듭니다."
approved: 2026-12-23
stages:
  - title: "흩어진 기록을 데이터로"
    text: "이미 있는 PDF 와 오피스 파일에서는 제목과 표의 구조를 유지한 채 내용을 추출합니다. 새로 생기는 기록은 처음부터 데이터로 받아 쌓고, 항목이 바뀌면 표를 원본에서 다시 만듭니다."
    items:
      - { id: document-parsers, label: "문서에서 텍스트와 표 추출", url: "https://github.com/iyulab/unpdf" }
      - { id: formdown, label: "글로 적는 입력 화면", url: "https://github.com/iyulab/formdown" }
      - { id: formbase, label: "입력을 쌓아 표로 만드는 엔진", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "스키마가 바뀌는 데이터를 위한 저장소", url: "https://github.com/iyulab/MorphDB" }
  - title: "데이터에서 예측과 계획을"
    text: "쌓인 표 한 장으로 예측 모델을 만듭니다. 판 위에 부품을 놓고 컨테이너에 상자를 싣는 일처럼 경우의 수가 많은 문제는 최적화 계산으로 배치를 찾습니다."
    items:
      - { id: mloop, label: "표 한 장에서 예측 모델까지", url: "https://github.com/iyulab/MLoop" }
      - { id: u-nesting, label: "부품 네스팅과 컨테이너 적재", url: "https://github.com/iyulab/u-nesting" }
  - title: "업무의 지식을 AI 의 근거로"
    text: "업무에 어떤 대상이 있고 서로 어떤 관계인지를 온톨로지로 정리합니다. 언어 모델이 기록에서 찾아 제안하고, 사람이 검토합니다. 문서는 의미와 키워드로 함께 검색합니다. AI 는 이렇게 정리한 지식에서 출처가 달린 사실만 전달받아 답합니다. 사실을 전달하는 부분은 아직 초기 구현입니다."
    items:
      - { id: formology, label: "업무의 맥락을 잃지 않는 시스템 설계", url: "https://github.com/iyulab/Formology" }
      - { id: eyu, label: "기록에서 대상과 관계 추출", url: "https://github.com/iyulab/Eyu" }
      - { id: fluxindex, label: "의미와 키워드를 함께 쓰는 검색", url: "https://github.com/iyulab/FluxIndex" }
      - { id: saem, label: "출처가 달린 사실만 전달", url: "https://github.com/iyulab/saem" }
  - title: "맡길 수 있는 만큼만 AI 에게"
    text: "AI 가 작은 일은 혼자 정하고 중요한 일은 사람에게 묻게 합니다. 자신감이 아니라 실제 정확도 기록을 보고 맡기는 범위를 정합니다. 답마다 누가 왜 답했는지가 남습니다."
    items:
      - { id: legateai, label: "혼자 정할 일과 물어볼 일 구분", url: "https://github.com/iyulab/LegateAI" }
      - { id: honeai, label: "누가 왜 답했는지 남기는 예측", url: "https://github.com/iyulab/HoneAI" }
      - { id: gil, label: "제안을 믿을지 정하는 법", url: "https://github.com/iyulab/gil" }
      - { id: lowline, label: "쓸수록 배우는 입력 화면", url: "https://github.com/iyulab/lowline" }
  - title: "어디서나 실행되는 AI 기반"
    text: "여러 회사의 언어 모델을 같은 방식으로 호출하고, 여러 AI 에이전트가 일을 나눠 맡게 합니다. 데이터를 밖으로 내보낼 수 없을 때는 내 컴퓨터에서 도는 모델을 씁니다."
    items:
      - { id: ironhive, label: "여러 AI 모델을 하나의 방식으로", url: "https://github.com/iyulab/ironhive" }
      - { id: lm-supply, label: "내 컴퓨터에서 도는 AI", url: "https://github.com/iyulab/lm-supply" }
---

```mermaid 그림 1. 기록이 판단이 되고, 사람이 정한 결과가 다시 기록이 됩니다. 기술마다 맡는 역할을 그린 것이고, 하나씩 따로 쓸 수 있습니다.
flowchart TD
  A[파일로 남은<br/>기록] --> D[(데이터)]
  B[새로 입력하는<br/>기록] --> D
  D --> P[예측]
  D --> K[지식]
  D --> L[계획]
  P --> G{맡겨도 될 만큼<br/>정확했나}
  K --> G
  L --> G
  G -- 그렇다 --> Y([AI 가 처리한다])
  G -- 아니다 --> H([사람이 정한다])
  H -- 다음 판단의 근거 --> D
```
