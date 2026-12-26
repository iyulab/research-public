---
lang: ko
title: "흩어진 기록에서 믿고 맡길 판단까지"
lead: "회사에는 이미 많은 것이 쌓여 있습니다. 파일로 남은 보고서, 화면에 입력한 값, 표로 정리한 실적. 이유랩은 이것을 기계가 다룰 수 있는 데이터로 모으고, 거기서 예측과 계획과 지식을 얻고, 그 답을 어디까지 맡길지 사람이 정하게 하는 기술을 만듭니다."
approved: 2026-12-23
stages:
  - title: "흩어진 기록을 데이터로"
    text: "이미 있는 PDF 와 오피스 파일에서는 제목과 표의 구조를 유지한 채 텍스트를 추출합니다. 새로 생기는 기록은 입력 폼에서 원본 그대로 받아 저장하고, 스키마가 바뀌면 원본에서 테이블을 다시 만듭니다."
    items:
      - { id: document-parsers, label: "문서에서 텍스트와 표 추출", url: "https://github.com/iyulab/unpdf" }
      - { id: formdown, label: "텍스트로 정의하는 입력 폼", url: "https://github.com/iyulab/formdown" }
      - { id: formbase, label: "스키마 온 리드 데이터 엔진", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "동적 스키마 데이터베이스", url: "https://github.com/iyulab/MorphDB" }
  - title: "데이터에서 예측과 계획을"
    text: "CSV 한 장으로 예측 모델을 만드는 AutoML을 개발합니다. 부품 네스팅이나 컨테이너 적재처럼 경우의 수가 많은 문제는 최적화 알고리즘으로 풉니다."
    items:
      - { id: mloop, label: "AutoML 예측 모델", url: "https://github.com/iyulab/MLoop" }
      - { id: u-nesting, label: "2D 네스팅과 3D 적재 최적화", url: "https://github.com/iyulab/u-nesting" }
  - title: "업무의 지식을 AI 의 근거로"
    text: "업무의 엔터티와 관계를 온톨로지로 정리합니다. LLM(대규모 언어 모델)이 기록에서 추출해 제안하고, 사람이 검토합니다. 문서는 벡터와 키워드를 결합한 하이브리드 검색으로 찾습니다. AI 는 이렇게 정리한 지식에서 출처가 달린 사실만 전달받아 답합니다. 사실을 전달하는 부분은 아직 초기 구현입니다."
    items:
      - { id: formology, label: "업무의 맥락을 잃지 않는 시스템 설계", url: "https://github.com/iyulab/Formology" }
      - { id: eyu, label: "엔터티와 관계 추출", url: "https://github.com/iyulab/Eyu" }
      - { id: fluxindex, label: "RAG용 하이브리드 검색", url: "https://github.com/iyulab/FluxIndex" }
      - { id: saem, label: "출처가 달린 사실만 전달", url: "https://github.com/iyulab/saem" }
  - title: "맡길 수 있는 만큼만 AI 에게"
    text: "AI 에이전트가 작은 일은 자율로 결정하고 중요한 일은 사람에게 에스컬레이션하게 합니다. 모델의 신뢰도 점수가 아니라 실제 정확도 이력을 보고 자동화 범위를 정합니다. 답마다 누가 왜 답했는지가 남습니다."
    items:
      - { id: legateai, label: "자율 결정과 에스컬레이션 구분", url: "https://github.com/iyulab/LegateAI" }
      - { id: honeai, label: "출처가 남는 모델 캐스케이드", url: "https://github.com/iyulab/HoneAI" }
      - { id: gil, label: "자동 완성의 신뢰도 임계값", url: "https://github.com/iyulab/gil" }
      - { id: lowline, label: "필드 값을 추천하는 입력 폼", url: "https://github.com/iyulab/lowline" }
  - title: "어디서나 실행되는 AI 인프라"
    text: "여러 프로바이더의 LLM을 하나의 인터페이스로 호출하고, 멀티 에이전트를 오케스트레이션합니다. 데이터를 외부로 내보낼 수 없을 때는 로컬 모델을 씁니다."
    items:
      - { id: ironhive, label: "멀티 프로바이더 LLM 프레임워크", url: "https://github.com/iyulab/ironhive" }
      - { id: lm-supply, label: "로컬 AI 모델 추론", url: "https://github.com/iyulab/lm-supply" }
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
  G -- 그렇다 --> Y([AI 가 자동 처리])
  G -- 아니다 --> H([사람이 결정])
  H -- 다음 판단의 근거 --> D
```
