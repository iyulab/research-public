---
slug: automl-search-audit
lang: en
title: "Counting the discarded attempts: what became of 38 design changes to an AutoML search"
summary: "We counted every design change tried on one tool that picks prediction models by itself, including the ones thrown away. Of 38, 21 were rejected and 9 adopted. With the adopted settings switched on together, 15 of 23 tables never used in design got better and 1 got worse."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-25
updated: 2026-12-25
areas: [automl]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "What became of 38 design changes to one AutoML search: a retrospective audit"
    date: 2026-12-25
    doi: "10.5281/zenodo.25606462"
  - kind: kit
    title: "Archive (labels of the 38 candidates · result rows · recount script)"
    doi: "10.5281/zenodo.25606462"
  - kind: software
    title: "MLoop (open-source AutoML tool)"
    url: "https://github.com/iyulab/MLoop"
related_tech: [mloop]
cite_doi: "10.5281/zenodo.25606462"
bibtex: |
  @techreport{jung2026automl,
    title       = {What became of 38 design changes to one AutoML search: a retrospective audit},
    author      = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25606462}
  }
---

A cook reworks a stew. They add the tofu first, turn down the heat, change the stock, and each time let sixteen regulars taste it. Then they say: "I made nine changes and it got better."

That sentence leaves things out. How many changes were tried to keep nine? Was the bar for keeping one set beforehand, or after tasting? And would a guest who walks in for the first time like it too?

People who improve software do the same thing every day, and the attempts they throw away are seldom written down. This study takes one tool of our own and counts all of them.

## In one sentence

Of 38 design changes tried on the search of an AutoML tool, **21 were rejected, 9 adopted and 8 held.** Three of the nine went in directly because a criterion written down beforehand was met. With the adopted settings switched on together, **15 of 23 tables that no design decision had used got better, 7 were equal and 1 got worse.** The experiment does not say which setting did it.

## What AutoML is

AutoML tools take a table, try many learning methods and settings by themselves, and pick the prediction model that fits best. The part that decides what to try, in what order and for how long is the **search**. This study looks back at the search of iyulab's open-source tool [MLoop](https://github.com/iyulab/MLoop).

Each change was compared with the version before it on up to 16 public tables, with 60 seconds of training and 3 to 5 different splits of the data.

## How they were counted

We read 29 benchmark reports and 72 development logs in full, and counted each change that had been compared with a baseline as one **candidate**. For each we recorded what became of it, by which path it was adopted, and whether the criterion was written before the result. Language models read the records and assigned the labels; a second rating, made without sight of the first, agreed on the outcome of 35 of 38. Both were made by models of the same family, so this is not independent evidence that the labels are right.

The figure shows the three questions the study asks.

```declart Figure 1. Three questions for checking whether a change was really an improvement.
kind = "flow"

[[items]]
label = "How many were tried?"

[[items]]
label = "Was the bar set first?"
emphasis = "primary"

[[items]]
label = "Does it hold on new data?"
```

## Result 1 — a little over half were thrown away

| | Meaning | Count |
|---|---|---|
| Rejected | No benefit was shown | 21 |
| Adopted | 3 by rule · 2 after a further step · 4 by stated judgement | 9 |
| Held | Kept as a diagnostic, deferred, or not settled by the records | 8 |

The rejected share is 55%, with a 95% interval of 40–70%. The candidates share tables and people, so the real uncertainty is larger, and we do not say that most changes fail. "Rejected" does not mean shown to be harmful, either. It means that no benefit was shown.

The adopted side is more telling. Three of nine went in directly on a written criterion that was met; the second rating found two. The rest went in after more runs were added in view of the first result, or on a judgement with stated reasons.

## Result 2 — the same numbers, read differently

Sometimes four of five comparisons come out identical and only one differs. The mean difference then equals its own uncertainty (the standard error) **exactly, every time**, however large or small the difference is. Such a table sits right on the line between "equal" and "different", and until now the computer's rounding had been deciding which.

We varied only two things: how to count such tables, and how strict to be with so few repeats.

| Tables on the line count as | "Clearly" means | Harmful changes |
|---|---|---|
| Different | 2 standard errors | **4** |
| Different | A value adjusted for the few repeats | 2 |
| Equal | 2 standard errors | 2 |
| Equal | A value adjusted for the few repeats | **0** |

Not one measurement changed. So the report gives no number of harmful changes, and the code now counts such tables as equal.

## Result 3 — on tables that played no part in the choices

Choosing 38 times on the same 16 tables may simply fit those tables. So we set aside tables that no design decision had used. How to filter the tables and how to read the results were fixed before the runs.

**The adopted settings, on and off.** We put back, all at once, the seven adopted candidates that can be switched in the current code, and compared on with off on 23 tables.

```mermaid Figure 2. Tables on which the settings switched on were better than, equal to, or worse than switched off (23 in all).
xychart-beta
  x-axis ["Better", "Equal", "Worse"]
  y-axis "Tables" 0 --> 16
  bar [15, 7, 1]
```

By the rule fixed beforehand, the settings together were ahead. For comparison, two runs of identical code on 16 tables gave 2 · 13 · 1. At the stricter reading, 5 of the 23 were clearly better and none clearly worse.

**Against other tools.** On 25 tables, with the same splits and the same 60 seconds:

| Compared with | Better | Equal | Worse |
|---|---|---|---|
| FLAML | 6 | 7 | 12 |
| FLAML without gradient boosting | 12 | 7 | 6 |
| LightGBM, library defaults | 17 | 5 | 3 |
| XGBoost, library defaults | 20 | 2 | 3 |

The search was ahead of two boosting libraries at their default settings on most tables, and behind FLAML, whose approach it follows. At the stricter reading, 20 of the 25 tables do not separate it from FLAML; of the five that do, FLAML leads 3 to 2. The table shows how far it has come.

## How far this goes

- **It is a retrospective audit, not a preregistered study.** For only two candidates could the version history confirm that the criterion came before the result.
- **It is evidence from one implementation, one time budget and one team.** It says nothing about other AutoML tools. How the 16 development tables were picked was not recorded, and for 16 candidates the raw results no longer exist.
- **It is not an independent evaluation.** The organization that made the tool looked back at its own work.

## What it means

- **Count the discarded attempts, or you cannot weigh the ones you kept.** The adopted changes alone do not show how selective the process was.
- **The rule for judging matters as much as the result.** The same measurements gave zero harmful changes, or four.
- **We changed how we work.** A criterion is saved on its own before the run that tests it, every result records the versions of everything compared, and a set of tables is kept apart from design decisions.

## Going deeper

The report lists all 38 candidates and the source of every table. The archive holds both ratings, the surviving results, and a script that recounts the numbers in the report.

- Technical report: Jung, Kim, Lee, Yoon (2026). *What became of 38 design changes to one AutoML search: a retrospective audit.* Technical report, iyulab. DOI [10.5281/zenodo.25606462](https://doi.org/10.5281/zenodo.25606462)
- Tool and comparison harness: [MLoop](https://github.com/iyulab/MLoop)
