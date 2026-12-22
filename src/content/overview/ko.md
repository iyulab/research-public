---
lang: ko
title: "서식 한 장에서 AI 의 근거까지"
lead: "이 목록의 기술 여럿은 한 줄기로 이어집니다. 사람은 늘 하던 대로 서식을 쓰고, 그 기록이 다음 제안의 근거가 되고, 표가 되고, 업무의 지식이 되어 AI 가 출처를 대며 답하는 바탕이 됩니다. 이 줄기의 원칙을 적은 것이 Formology 입니다. 사람은 문서를 쓰고, 시스템은 데이터를 관리하고, AI 는 온톨로지를 제안합니다."
approved: 2026-12-22
stages:
  - title: "서식을 쓴다"
    text: "서식은 읽을 수 있는 글 한 편입니다. 채우는 동안 Lowline 이 빈칸의 값을 제안하고, 그 제안을 얼마나 믿을지는 Gil 이 확정된 기록에서 정합니다. 사람이 확정한 값만 다음 제안의 근거가 됩니다."
    items:
      - { id: formdown, name: Formdown, url: "https://github.com/iyulab/formdown" }
      - { id: lowline, name: Lowline, url: "https://github.com/iyulab/lowline" }
      - { id: gil, name: Gil, url: "https://github.com/iyulab/gil" }
  - title: "기록이 데이터가 된다"
    text: "Formology 의 데이터 층을 엔진으로 만든 것이 Formbase 입니다. 채운 서식을 먼저 그대로 쌓고, 서식이 선언한 모양대로 MorphDB 에 표를 세웁니다. 선언이 바뀌면 표를 고치지 않고 쌓아 둔 원본에서 다시 세웁니다."
    items:
      - { id: formology, name: Formology, url: "https://github.com/iyulab/Formology" }
      - { id: formbase, name: Formbase, url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, name: MorphDB, url: "https://github.com/iyulab/MorphDB" }
  - title: "데이터가 판단을 돕는다"
    text: "CSV 로 내보낸 표 한 장이면 MLoop 가 예측 모델을 만듭니다. HoneAI 는 모델과 규칙, 언어 모델과 사람을 차례로 세워 답마다 누가 답했는지를 남기고, 맞는다는 것이 쌓인 자리부터 맡깁니다."
    items:
      - { id: mloop, name: MLoop, url: "https://github.com/iyulab/MLoop" }
      - { id: honeai, name: HoneAI, url: "https://github.com/iyulab/HoneAI" }
  - title: "지식이 AI 의 근거가 된다"
    text: "Eyu 는 쌓인 기록에서 언어 모델로 개체와 관계를 찾아 근거와 함께 제안합니다. 사람이 검토한 온톨로지 위에서 Saem 은 AI 에이전트에게 출처가 달린 사실만 건넵니다. Saem 은 아직 패키지로 내놓지 않은 초기 구현입니다."
    items:
      - { id: eyu, name: Eyu, url: "https://github.com/iyulab/Eyu" }
      - { id: saem, name: Saem, url: "https://github.com/iyulab/saem" }
---

```mermaid 그림 1. 채운 서식 하나가 두 갈래로 일합니다. 왼쪽에서는 다음 서식의 제안이 되고, 아래로는 표와 지식이 됩니다. 점선은 전용 연결 없이 CSV 파일로 잇는 자리입니다.
flowchart TD
  F[서식을 글로 적기<br/>Formdown] --> L[서식 채우기<br/>Lowline]
  G[빈칸의 값 제안<br/>Gil] --> L
  L -- 사람이 확정한 기록 --> G
  L --> B[기록을 쌓고 표로<br/>Formbase · MorphDB]
  B --> E[개체와 관계 제안<br/>Eyu]
  E -- 사람의 검토 --> S[출처가 달린 사실<br/>Saem]
  S --> A([AI 에이전트의 답])
  L -. CSV .-> M[예측 모델<br/>MLoop]
  M --> H([누가 답했는지 남는 판단<br/>HoneAI])
```
