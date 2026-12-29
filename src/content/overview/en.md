---
lang: en
title: "From scattered records to decisions you can hand over"
lead: "A company already has a great deal on record: reports left as files, values typed into screens, results kept in tables. iyulab builds technology that gathers these into data machines can use, draws predictions, plans and knowledge from it, and lets people decide how much of the answering to hand over."
approved: 2026-12-23
stages:
  - title: "Scattered records into data"
    text: "From PDF and office files that already exist, text is extracted with its headings and tables intact. New records come in through input forms and are stored as they arrive, and when the schema changes, the tables are rebuilt from the originals."
    items:
      - { id: document-parsers, label: "Text and table extraction from documents", url: "https://github.com/iyulab/unpdf" }
      - { id: formdown, label: "Input forms defined in plain text", url: "https://github.com/iyulab/formdown" }
      - { id: formbase, label: "Schema-on-read data engine", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "Dynamic-schema database", url: "https://github.com/iyulab/MorphDB" }
  - title: "Predictions and plans from data"
    text: "We build AutoML that makes a predictive model from one CSV file. Problems with too many possibilities to try by hand, such as nesting parts or packing a container, are solved with optimization algorithms."
    items:
      - { id: mloop, label: "Predictive models with AutoML", url: "https://github.com/iyulab/MLoop" }
      - { id: u-nesting, label: "2D nesting and 3D packing optimization", url: "https://github.com/iyulab/u-nesting" }
  - title: "Knowledge of the work as the AI's grounds"
    text: "The entities and relations in a line of work are organized as an ontology. An LLM extracts them from the records and proposes them, and people review. Documents are found with hybrid search, which combines vectors and keywords. An AI is then given only facts from that knowledge that carry their sources. The part that delivers the facts is still an early implementation."
    items:
      - { id: formology, label: "System design that keeps the context of the work", url: "https://github.com/iyulab/Formology" }
      - { id: eyu, label: "Entity and relation extraction", url: "https://github.com/iyulab/Eyu" }
      - { id: fluxindex, label: "Hybrid search for RAG", url: "https://github.com/iyulab/FluxIndex" }
      - { id: saem, label: "Handing over only sourced facts", url: "https://github.com/iyulab/saem" }
  - title: "Only as much to AI as it has earned"
    text: "An AI agent decides small matters autonomously and escalates important ones to a person. How much is automated rests on the record of actual accuracy, not on the model's confidence score. Each answer keeps a record of who gave it and why."
    items:
      - { id: legateai, label: "Autonomous decisions and escalation", url: "https://github.com/iyulab/LegateAI" }
      - { id: honeai, label: "Model cascades with provenance", url: "https://github.com/iyulab/HoneAI" }
      - { id: gil, label: "Confidence thresholds for autocompletion", url: "https://github.com/iyulab/gil" }
      - { id: lowline, label: "Input forms that suggest field values", url: "https://github.com/iyulab/lowline" }
  - title: "AI infrastructure that runs anywhere"
    text: "LLMs from many providers are called through one interface, and multiple agents are orchestrated. Where data cannot leave, local models are used."
    items:
      - { id: ironhive, label: "Multi-provider LLM framework", url: "https://github.com/iyulab/ironhive" }
      - { id: lm-supply, label: "On-device AI model inference", url: "https://github.com/iyulab/lm-supply" }
---

```mermaid Figure 1. Records become decisions, and what people decide becomes a record again. The figure shows the place each technology takes; each can be used on its own.
flowchart TD
  A[Records left<br/>as files] --> D[(Data)]
  B[Records<br/>newly entered] --> D
  D --> P[Predictions]
  D --> K[Knowledge]
  D --> L[Plans]
  P --> G{Right often enough<br/>to hand over?}
  K --> G
  L --> G
  G -- yes --> Y([AI handles it])
  G -- no --> H([A person decides])
  H -- grounds for the next --> D
```
