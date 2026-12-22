---
lang: ko
title: "서식 한 장에서 AI 의 근거까지"
lead: "점검표, 접수증, 발주서. 회사의 일은 서식에 남습니다. 이유랩은 그 서식 한 장이 다음 서식을 돕고, 표로 정리되고, 마침내 AI 가 근거를 대며 답하는 지식이 되도록 잇는 기술을 만듭니다. 사람은 늘 하던 대로 문서를 쓰고, 정리는 시스템이 맡습니다. AI 는 제안하고, 사람이 확인합니다."
approved: 2026-12-22
stages:
  - title: "서식을 채운다"
    text: "서식을 글 쓰듯 적으면 화면에 입력 양식으로 뜹니다. 채우는 동안에는 지난 기록에서 배운 값을 빈칸에 제안합니다. 충분히 맞아 온 칸에만 제안하고, 사람이 확인한 값만 다음 제안의 근거로 삼습니다."
    items:
      - { id: formdown, label: "글로 적는 입력 양식", url: "https://github.com/iyulab/formdown" }
      - { id: lowline, label: "쓸수록 배우는 양식", url: "https://github.com/iyulab/lowline" }
      - { id: gil, label: "제안을 믿을지 정하는 법", url: "https://github.com/iyulab/gil" }
  - title: "기록이 표가 된다"
    text: "채운 서식은 먼저 원본 그대로 쌓아 두고, 서식에 적힌 칸대로 표를 만듭니다. 서식의 칸이 바뀌면 표를 손보는 대신 쌓아 둔 원본에서 다시 만듭니다. 그래서 처음부터 완벽한 표를 설계하지 않아도 됩니다."
    items:
      - { id: formology, label: "서식에서 시작하는 시스템 설계", url: "https://github.com/iyulab/Formology" }
      - { id: formbase, label: "서식을 쌓아 표로 만드는 엔진", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "모양이 바뀌는 표를 담는 저장소", url: "https://github.com/iyulab/MorphDB" }
  - title: "표가 예측이 된다"
    text: "쌓인 표 한 장으로 예측 모델을 만듭니다. 모델이 모든 답을 맡지는 않습니다. 모델과 규칙, 언어 모델과 사람을 차례로 세워 두고, 맞는다는 것이 쌓인 일부터 넘깁니다. 답마다 누가 답했는지가 남습니다."
    items:
      - { id: mloop, label: "표 한 장에서 예측 모델까지", url: "https://github.com/iyulab/MLoop" }
      - { id: honeai, label: "누가 왜 답했는지 남기는 예측", url: "https://github.com/iyulab/HoneAI" }
  - title: "지식이 AI 의 근거가 된다"
    text: "쌓인 기록에 어떤 대상이 있고 서로 어떻게 이어지는지를 언어 모델이 찾아 제안하고, 사람이 검토합니다. 이렇게 정리한 지식의 지도를 온톨로지라고 부릅니다. AI 는 그 지도에서 출처가 달린 사실만 건네받아 답합니다. 사실을 건네는 부분은 아직 초기 구현입니다."
    items:
      - { id: eyu, label: "기록에서 대상과 관계 찾기", url: "https://github.com/iyulab/Eyu" }
      - { id: saem, label: "출처가 달린 사실만 건네기", url: "https://github.com/iyulab/saem" }
---

```mermaid 그림 1. 채운 서식 하나가 여러 갈래로 쓰입니다. 왼쪽에서는 다음 서식의 제안이 되고, 아래로는 표와 지식이 됩니다. 점선은 표를 파일로 내보내 잇는 자리입니다.
flowchart TD
  F[서식을 글로 적는다] --> L[서식을 채운다]
  G[빈칸에 넣을<br/>값을 제안한다] --> L
  L -- 사람이 확인한 기록 --> G
  L --> B[기록을 쌓아<br/>표로 만든다]
  B --> E[대상과 관계를<br/>찾아 제안한다]
  E -- 사람의 검토 --> S[출처가 달린<br/>사실을 건넨다]
  S --> A([AI 가 근거를<br/>대며 답한다])
  L -. 표 파일 .-> M[예측 모델을<br/>만든다]
  M --> H([누가 답했는지<br/>남는다])
```
