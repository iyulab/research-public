---
lang: en
title: "From a single form to the grounds of an AI's answer"
lead: "Checklists, intake slips, purchase orders: a company's work is left behind in its forms. iyulab builds the technology that lets one such form help with the next, settle into tables, and in the end become knowledge an AI can cite when it answers. People go on writing documents as they always have, and the system does the sorting. AI proposes, and people confirm."
approved: 2026-12-22
stages:
  - title: "A form is filled in"
    text: "Write a form the way you would write a note, and it opens on screen as an input form. While it is filled in, values learned from past records are suggested for the empty fields. Only fields where suggestions have been right often enough get one, and only values a person confirmed count towards the next."
    items:
      - { id: formdown, label: "Input forms written as text", url: "https://github.com/iyulab/formdown" }
      - { id: lowline, label: "Forms that learn with use", url: "https://github.com/iyulab/lowline" }
      - { id: gil, label: "Deciding when to trust a suggestion", url: "https://github.com/iyulab/gil" }
  - title: "Records become tables"
    text: "Filled forms are first kept exactly as they are, and tables are then built from the fields the form declares. When the fields change, the table is not patched but built again from the originals. Nobody has to design the perfect table in advance."
    items:
      - { id: formology, label: "System design that starts from the form", url: "https://github.com/iyulab/Formology" }
      - { id: formbase, label: "An engine that turns forms into tables", url: "https://github.com/iyulab/Formbase" }
      - { id: morphdb, label: "A store for tables that change shape", url: "https://github.com/iyulab/MorphDB" }
  - title: "Tables become predictions"
    text: "One table of records is enough to build a predictive model. The model does not take every answer. Models, rules, language models and people stand in order, and work is handed over where being right has been shown. Each answer keeps a note of who gave it."
    items:
      - { id: mloop, label: "From one table to a predictive model", url: "https://github.com/iyulab/MLoop" }
      - { id: honeai, label: "Predictions that say who answered", url: "https://github.com/iyulab/HoneAI" }
  - title: "Knowledge grounds the AI"
    text: "A language model finds what things appear in the records and how they relate, and proposes them for people to review. The resulting map of knowledge is called an ontology. An AI is handed only facts from that map that carry their sources. The part that hands over the facts is still an early implementation."
    items:
      - { id: eyu, label: "Finding things and relations in records", url: "https://github.com/iyulab/Eyu" }
      - { id: saem, label: "Handing over only sourced facts", url: "https://github.com/iyulab/saem" }
---

```mermaid Figure 1. One filled form is used in several ways. To the side it becomes the next form's suggestions; downward it becomes tables and knowledge. The dotted line is a step made by exporting the table as a file.
flowchart TD
  F[Write the form as text] --> L[Fill in the form]
  G[Suggest values<br/>for its blanks] --> L
  L -- records people confirmed --> G
  L --> B[Keep records,<br/>build tables]
  B --> E[Propose things<br/>and relations]
  E -- reviewed by people --> S[Hand over facts<br/>with sources]
  S --> A([AI answers and<br/>cites its grounds])
  L -. table file .-> M[Build a<br/>predictive model]
  M --> H([Who answered<br/>is on record])
```
