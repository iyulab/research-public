---
lang: en
title: "From scattered records to decisions you can hand over"
lead: "A company already has a great deal on record: reports left as files, values typed into screens, results kept in tables. iyulab builds technology that gathers these into data machines can use, draws predictions, plans and knowledge from it, and lets people decide how much of the answering to hand over."
approved: 2026-12-23
stages:
  - title: "Scattered records into data"
    text: "From PDF and office files that already exist, the content is taken out with its headings and tables intact. New records are taken in as data from the start and kept, and when the fields change, the table is built again from the originals."
    items:
      - { id: document-parsers, label: "Getting content out of files", url: "https://github.com/iyulab/unpdf" }
      - { id: formdown, label: "Input screens written as text", url: "https://github.com/iyulab/formdown" }
      - { id: formbase, label: "An engine that keeps input and builds tables", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "A store for tables that change shape", url: "https://github.com/iyulab/MorphDB" }
  - title: "Predictions and plans from data"
    text: "One table of records is enough to build a predictive model. Where the possibilities are too many to try by hand, as in placing parts on a sheet or boxes in a container, computation finds the places."
    items:
      - { id: mloop, label: "From one table to a predictive model", url: "https://github.com/iyulab/MLoop" }
      - { id: u-nesting, label: "Finding where parts and boxes go", url: "https://github.com/iyulab/u-nesting" }
  - title: "Knowledge of the work as the AI's grounds"
    text: "What things a line of work involves, and how they relate, is set in order. A language model finds them in the records and proposes them, and people review. Text in documents is searched by meaning and by words together. An AI is then handed only facts from that knowledge that carry their sources. The part that hands over the facts is still an early implementation."
    items:
      - { id: formology, label: "System design that keeps the context of the work", url: "https://github.com/iyulab/Formology" }
      - { id: eyu, label: "Finding things and relations in records", url: "https://github.com/iyulab/Eyu" }
      - { id: fluxindex, label: "Finding by meaning and by words", url: "https://github.com/iyulab/FluxIndex" }
      - { id: saem, label: "Handing over only sourced facts", url: "https://github.com/iyulab/saem" }
  - title: "Only as much to AI as it has earned"
    text: "The AI settles small matters alone and asks a person about what matters. How much is handed over rests on the record of being right, not on confidence. Each answer keeps a note of who gave it and why."
    items:
      - { id: legateai, label: "Telling what to settle from what to ask", url: "https://github.com/iyulab/LegateAI" }
      - { id: honeai, label: "Predictions that say who answered", url: "https://github.com/iyulab/HoneAI" }
      - { id: gil, label: "Deciding when to trust a suggestion", url: "https://github.com/iyulab/gil" }
      - { id: lowline, label: "Input screens that learn with use", url: "https://github.com/iyulab/lowline" }
  - title: "Groundwork that runs anywhere"
    text: "Language models from different companies are called one way, and several AI agents share a task. Where data cannot leave, models running on your own computer are used."
    items:
      - { id: ironhive, label: "Many AI models, called one way", url: "https://github.com/iyulab/ironhive" }
      - { id: lm-supply, label: "AI on your own computer", url: "https://github.com/iyulab/lm-supply" }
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
