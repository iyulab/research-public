---
lang: en
title: "From a single form to the grounds of an AI's answer"
lead: "Several of the technologies on this list run in one line. People fill in forms as they always have, and those records become the grounds for the next suggestion, then tables, then knowledge of the business that lets an AI answer with its sources. Formology states the principle behind the line: people write documents, the system manages data, and AI proposes the ontology."
approved: 2026-12-22
stages:
  - title: "A form is written"
    text: "A form is one readable text. While it is filled in, Lowline suggests values for its empty fields, and Gil decides from the settled records how far a suggestion can be trusted. Only values a person confirmed become grounds for the next one."
    items:
      - { id: formdown, name: Formdown, url: "https://github.com/iyulab/formdown" }
      - { id: lowline, name: Lowline, url: "https://github.com/iyulab/lowline" }
      - { id: gil, name: Gil, url: "https://github.com/iyulab/gil" }
  - title: "Records become data"
    text: "Formbase is the engine for the data layer that Formology describes. It keeps filled forms as they are first, then builds tables in MorphDB in the shape the form declares. When the declaration changes, the table is not patched but built again from the originals."
    items:
      - { id: formology, name: Formology, url: "https://github.com/iyulab/Formology" }
      - { id: formbase, name: Formbase, url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, name: MorphDB, url: "https://github.com/iyulab/MorphDB" }
  - title: "Data supports decisions"
    text: "A table exported as one CSV file is enough for MLoop to build a predictive model. HoneAI puts models, rules, language models and people in order, records who gave each answer, and hands work over where being right has been shown."
    items:
      - { id: mloop, name: MLoop, url: "https://github.com/iyulab/MLoop" }
      - { id: honeai, name: HoneAI, url: "https://github.com/iyulab/HoneAI" }
  - title: "Knowledge grounds the AI"
    text: "Eyu uses a language model to find entities and relations in the records and proposes them with their grounds. On an ontology that people have reviewed, Saem gives AI agents only facts that carry their sources. Saem is an early implementation and has no published package yet."
    items:
      - { id: eyu, name: Eyu, url: "https://github.com/iyulab/Eyu" }
      - { id: saem, name: Saem, url: "https://github.com/iyulab/saem" }
---

```mermaid Figure 1. One filled form works in two directions. To the side it becomes the next form's suggestions; downward it becomes tables and knowledge. The dotted line is a step made with a CSV file, without a dedicated connector.
flowchart TD
  F[Write the form as text<br/>Formdown] --> L[Fill in the form<br/>Lowline]
  G[Suggest field values<br/>Gil] --> L
  L -- records people confirmed --> G
  L --> B[Keep records, build tables<br/>Formbase, MorphDB]
  B --> E[Propose entities and relations<br/>Eyu]
  E -- reviewed by people --> S[Facts with their sources<br/>Saem]
  S --> A([An AI agent's answer])
  L -. CSV .-> M[Predictive model<br/>MLoop]
  M --> H([Decisions that say who answered<br/>HoneAI])
```
