---
slug: code-list-revision
lang: en
title: "Carrying memory across a code-list revision breaks a precision promise"
summary: "When the codes used to classify records are renumbered, a system that answers confidently from memory starts getting them badly wrong. On two public record streams a promised precision of 0.94 and 0.87 fell to 0.44 and 0.007; starting the memory afresh at the revision kept the promise."
type: preprint
published: 2026-11-16
updated: 2026-11-16
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung"]
affiliation: iyulab
outputs:
  - kind: preprint
    title: "Preprint"
    date: 2026-11-16
    doi: "10.5281/zenodo.24069103"
  - kind: kit
    title: "Reproduction kit (public data → every table)"
    url: "https://github.com/iyulab/gil-replication"
  - kind: software
    title: "Gil (open-source record keeper)"
    url: "https://github.com/iyulab/gil"
cite_doi: "10.5281/zenodo.24069103"
bibtex: |
  @misc{jung2026carrying,
    title  = {Carrying memory across a code-list revision breaks a precision promise: two public streams, a monitor that notices, and a request for counterexamples},
    author = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung},
    year   = {2026},
    note   = {Preprint},
    publisher = {Zenodo},
    doi    = {10.5281/zenodo.24069103}
  }
---

Someone who has staffed a company's front desk for years doesn't need the directory when you ask for accounting: "extension 17." They are almost always right, so they answer what they are sure of straight away and look up only what they are unsure of.

One Monday the company renumbers every extension. 17 is now the canteen. The receptionist still answers, confidently, "17." That confidence came from years of memory, and the memory no longer describes today. A new hire who started the same day knows nothing and looks everything up — slower, but not wrong.

Software goes through the same thing. The classification codes used at work — for diseases, workplace injuries, hygiene violations — are revised every few years, and programs that classify records automatically keep running without knowing. This study measured, on real public data, what happens then and how quickly it can be noticed.

## In one sentence

Some systems promise that of the answers they give, at least a stated share will be right. On the day a code list is revised and its numbers are reassigned, that promise quietly breaks: on two public record streams the promise was 0.94 and 0.87 and the result 0.44 and 0.007. But **a memory that starts afresh at the revision keeps the promise**, and a monitor that watches the realized precision noticed the problem 54 and 163 records later without being told about the revision.

## What a precision promise is

Some programs that classify records answer only when confident and leave the rest to people. Such a program makes a promise: **of the answers I give, at least this share will be right.** The promise rests on the assumption that the records to come resemble the records seen, and a revision that renumbers the codes breaks that assumption most plainly.

## How it was done

- **Two public record streams**: violations in Chicago food inspections (the revised food code of 1 July 2018 renumbered violations from 1–70 to 1–64) and the nature-of-injury code in US OSHA severe injury reports (OIICS 3.0 codes from January 2024). Each record is settled with the code the source lists.
- **The keeper**: iyulab's open-source [Gil](https://github.com/iyulab/gil). It replays settled records in the order they were settled, chooses the thresholds that meet a target precision (0.9), and chooses again as records accumulate. Each answer keeps the promise it was given under, so promise and outcome can be compared afterwards.
- **Two arms**: both see the same records after the revision. Arm C remembers every record before it; arm N starts with an empty memory at the revision.
- **The monitor**: without being told about the revision, it raises an alarm when fewer than 0.75 of the last 100 answers whose rightness came back were right.
- **Comparison tools**: two score-threshold tools (CalibRoute and MAPIE), with thresholds set on pre-revision data and then frozen, at the same 0.9 target. Before the revision both met their target (0.949–0.952 on Chicago, 0.901–0.913 on OSHA).

## What it found

The first 1,000 records after the revision:

| Stream | Memory | Answered | Promised precision | Realized precision |
|---|---|---|---|---|
| Chicago | carried over (C) | 655 | 0.940 | **0.441** |
| Chicago | started afresh (N) | 356 | 0.969 | 0.975 |
| OSHA | carried over (C) | 153 | 0.869 | **0.007** |
| OSHA | started afresh (N) | 0 | — | — |

1. **Carrying memory over breaks the promise.** Chicago promised 0.94 and delivered 0.44; OSHA promised 0.87 and delivered 0.007. Over the next 4,000 records the promise still exceeded the outcome (Chicago 0.802 promised, 0.611 realized; OSHA 0.536 and 0.038). Chicago recovered only after 20,000 records (0.972 realized against 0.967 promised); OSHA did not recover within the 17,746 records available.
2. **Splitting memory at the revision keeps it.** The fresh arm delivered at least what it promised in every range in which it answered — over the next 4,000 records, 0.982 against 0.975 on Chicago (2,570 answered) and 0.929 against 0.910 on OSHA (294 answered). While it was not confident it did not answer and left the records to people.
3. **The monitor notices without being told.** No alarm before the revision; the first alarm came 54 records after it on Chicago and 163 on OSHA. On other public streams without a revision the same settings raised no alarm.
4. **Frozen thresholds are confidently wrong.** In the first 1,000 records after the revision the two tools answered 94–100% of records, at a precision of 0.004 on Chicago and 0.064 on OSHA. CalibRoute's shift check stopped every batch on Chicago, where the classifier's confidence moved, and flagged none on OSHA, where the confidence stayed put while the codes were renumbered.

## What it means

- **An edition is a unit of memory.** Splitting memory where a new edition of the classification is declared was the most direct way to keep the promise — not "always start afresh", but "split where the edition changes".
- **Watch the promise against the outcome.** A simple monitor counting how many answers were right surfaced the problem within a few hundred records, without knowing about the revision. The monitor only reports; it does not wipe the memory on its own, and that decision stays with people.
- **A classifier's confidence is not an alarm.** After renumbering, a classifier can keep pointing confidently at the old numbers. A check that watches only the input distribution can miss such a revision.

## Going deeper

This page only sketches what iyulab asked and what it found. The design details, every table, the settings of the comparison tools, and the limits and interpretation are in the original, and the reproduction kit rebuilds every table in it from public data.

- Preprint: Jung, Kim, Lee (2026). *Carrying memory across a code-list revision breaks a precision promise: two public streams, a monitor that notices, and a request for counterexamples.* Zenodo. DOI [10.5281/zenodo.24069103](https://doi.org/10.5281/zenodo.24069103)
- Reproduction kit: [gil-replication](https://github.com/iyulab/gil-replication)
- The keeper: [Gil](https://github.com/iyulab/gil)
