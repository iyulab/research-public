---
slug: code-list-revision
lang: en
title: "Carrying memory across a code-list revision breaks a precision promise"
summary: "When the codes used to classify records are renumbered, a system that answers confidently from memory starts getting them badly wrong. On two public record streams a promised precision of 0.94 and 0.87 fell to 0.44 and 0.007; starting the memory afresh at the revision kept the promise."
type: preprint
published: 2026-11-16
approved: 2026-12-10
updated: 2026-12-17
updates:
  - date: 2026-12-17
    note: "Revised to follow version 3 of the preprint. The main results are unchanged; added are the monitor's sensitivity to its settings and checks under other targets and classifiers, and two streams withdrawn from the preprint are no longer counted."
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: preprint
    title: "Preprint"
    date: 2026-12-16
    doi: "10.5281/zenodo.24069103"
  - kind: kit
    title: "Reproduction kit (public data → main tables)"
    url: "https://github.com/iyulab/gil-replication"
  - kind: software
    title: "Gil (open-source record keeper)"
    url: "https://github.com/iyulab/gil"
cite_doi: "10.5281/zenodo.24069103"
bibtex: |
  @misc{jung2026code,
    title  = {When a code list is revised, a stated precision stops holding: a measurement on two public record streams, and a monitor that notices},
    author = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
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

A system that promises "at least this share of my answers will be right" breaks that promise badly when it carries its memory across a revision that renumbers the codes: on two public record streams it promised 0.94 and 0.87 and delivered 0.44 and 0.007. **A memory started afresh at the revision keeps the promise**, and a monitor that watches the realized precision raised its first alarm 54 and 163 records after the revision without being told about it.

## A system that promises precision

Many record-keeping systems suggest a field's value from records already settled and let a person confirm or correct it. Answering only when confident and leaving the rest to people is **selective prediction**: the share answered is the **coverage**, and the share of answers that are right is the **precision**. Choose a target precision and a threshold that meets it, and the system is making a promise: **of the answers I give, at least this share will be right.**

The keeper studied here is iyulab's open-source [Gil](https://github.com/iyulab/gil). It does not hold out a validation sample. It replays the settled records in the order they were settled and, for each layer of evidence — an exact key, similar earlier records — chooses the threshold that meets the target precision, choosing again as new records are settled. Each answer carries the promise it was given under, and the record keeps it, so the realized precision can be counted against the promise afterwards.

```declart Figure 1. The keeper's cycle. Thresholds are chosen again as settled records accumulate, and every answer keeps the promise it was given under.
kind = "flow"
view = "cycle"

[[items]]
label = "Settled records"

[[items]]
label = "Replay in order"

[[items]]
label = "Threshold per layer"
emphasis = "primary"

[[items]]
label = "Promised answer"

[[items]]
label = "Person checks"
```

Replay removes the need for a held-out sample, but not the assumption underneath it. A promise chosen on the past is a statement about **records that resemble the past** — what statistics calls exchangeability.

## The assumption a revision breaks

A code-list revision is the plainest break of that assumption. When a new edition of a classification renumbers its codes, the same number means something else from one day on, and the records before that day are no longer evidence for the records after it. The study took two public record streams that went through such a revision. In both, each record is settled with the code the source lists, in event order.

| | Chicago food inspections | US OSHA severe injury reports |
|---|---|---|
| One record | One violation in an inspection | One injury report |
| Value to suggest | Violation number | Nature-of-injury code |
| Revision | Revised food code, effective 2018-07-01 | OIICS 3.0 codes from 2024-01 |
| Size of the revision | Numbers 1–70 became 1–64; 45 numbers occur on both sides | The four most common pre-revision codes: 0.73–0.76 of reports in each month of Q4 2023, 0.05 in each month of Q1 2024 |

In Chicago the same numbers appear on both sides of the revision with different meanings; in OSHA the most common codes all but vanished overnight.

## Three claims

The preprint sets out three claims and reports its results against them.

1. **Break.** A keeper that carries its memory over a revision that rewrites code numbers promises far more than it realizes in the first records after the revision.
2. **Split.** A keeper that starts its memory at the revision keeps its promise in every range in which it answers.
3. **Detection.** A monitor on the realized precision of the answers whose rightness came back notices the revision without being told about it: in the default setting it first fired 54 and 163 records after the revision, and not once before it.

## Design

**Two arms.** Both arms are the same keeper, at a target precision of 0.9 and with at least 30 answered records before a threshold is used, and both receive the same records after the revision. The only difference is the memory they hold at the revision.

```declart Figure 2. The two arms differ only in the memory they hold at the revision.
kind = "comparison"

[[columns]]
label = "C (carry memory over)"

[[columns]]
label = "N (start afresh)"

[[rows]]
label = "Records before"
"C (carry memory over)" = "All, codes unchanged"
"N (start afresh)" = "None"

[[rows]]
label = "Records after"
"C (carry memory over)" = "Same"
"N (start afresh)" = "Same"

[[rows]]
label = "Target precision"
"C (carry memory over)" = "0.9"
"N (start afresh)" = "0.9"
```

Each arm chooses at the revision, after 250, 500, 1,000, 2,000 and 4,000 records, and from then on whenever the settled records have grown by 10%. The records after the revision are split into ranges; for each range the study reports the answered count, the precision of the answers, the promise (the mean of what the answering layer promised) and the difference between promise and precision, with a Wilson 95% interval.

**The monitor.** The third claim is tested in a separate run that follows each stream from the start without telling the keeper about the revision. The first 5,000 records are settled as typed; after that, the keeper answers each record first, and the answer is settled as "accepted" when it equals the source code and as "corrected" when it does not. The monitor's rule is one line.

```mermaid Figure 3. The realized-precision monitor. An alarm only reports; it does not wipe the memory.
flowchart TD
  A[New record] --> B[Keeper answers first]
  B --> C{Same as the source code?}
  C -- yes --> D[Settled as accepted]
  C -- no --> E[Settled as corrected]
  D --> F[Share right among the last 100 judged answers]
  E --> F
  F -- 0.75 or more --> A
  F -- below 0.75 --> H[Alarm: the current choice no longer stands]
```

0.75 is the target of 0.9 less 0.15. An alarm is counted where it first appears, and the next one only after at least 5,000 records and 100 judged answers.

**Tools that freeze their threshold.** For comparison, two public score-threshold tools — CalibRoute 0.4.0 and the risk-control module of MAPIE 1.6.0 — were run as documented with one off-the-shelf text classifier (multinomial logistic regression on word 1–2-grams of the free text and one-hot categorical columns), trained on half of the pre-revision records, calibrated on a quarter and checked on the last quarter (five seeds). Two variants: one routes batches of 250 records through CalibRoute's own shift check; the other retrains and re-thresholds after the revision at the keeper's choice points.

A public kit rebuilds the main tables from the public data with the published `iyulab-gil` 0.10.0 package. OSHA is pinned by the archive's SHA-256 and reproduces exactly; the Chicago portal keeps changing, and later downloads reproduce every rate within 0.002.

## Result 1 — carrying memory over breaks the promise; splitting keeps it

The first 1,000 records after the revision. A last column near or below zero means the promise was kept; a large positive value means the promise ran ahead of reality.

| Stream | Arm | Answered | Precision | Promise | Promise − precision (95% interval) |
|---|---|---|---|---|---|
| Chicago | N | 356 | 0.975 | 0.969 | −0.006 [−0.018, +0.016] |
| Chicago | C | 655 | **0.441** | 0.940 | **+0.499** [+0.461, +0.537] |
| OSHA | N | 0 | — | — | — |
| OSHA | C | 153 | **0.007** | 0.869 | **+0.862** [+0.833, +0.868] |

In counts it is starker. In Chicago, C answered 655 records and got about 289 right; N answered only 356 and got about 347 right — fewer answers, more of them right. In OSHA, C answered 153 and got one right; N was not yet confident, answered none, and left them all to people.

Over the next 4,000 records C still promised more than it delivered (Chicago 0.802 promised, 0.611 realized; OSHA 0.536 and 0.038). N answered 2,570 records in Chicago at 0.982 against 0.975 promised, and 294 in OSHA at 0.929 against 0.910. In every range in which N answered, its promise ran ahead of its precision by at most 0.0002. C recovered in Chicago only much later (0.972 realized against 0.967 promised over records 20,000–120,000) and not in OSHA within the 17,746 records available. The danger lasts until records of the new edition pile up enough to push the old memory out.

## Result 2 — the monitor notices without being told

| Stream | Records followed | Revision at | Alarms | Before the revision | First alarm after |
|---|---|---|---|---|---|
| Chicago | 210,842 | record 90,842 | 2 | 0 | 54 records |
| OSHA | 105,991 | record 88,245 | 3 | 0 | 163 records |

Silent through nearly 90,000 records before the revision, the monitor fired within a few hundred after it. The later alarms say the carried-over memory was still answering with old codes more than 5,000 records on — the run does nothing with an alarm.

How much room the monitor had differed between the two streams. The lowest share right among 100 answers before the revision was 0.92 in Chicago but 0.77 in OSHA, close to the alarm line of 0.75. Across nine combinations of window and margin, Chicago never raised a false alarm, while three of the more sensitive settings did in OSHA. Widening the window to 200 removed the false alarms, at the price of a later first alarm.

On thirteen streams without a revision the same monitor with the same constants raised no alarm. Three of them had fewer than 1,000 answers, one of those none at all, so they say little about false alarms. On one further stream, counted later, it fired once: a nine-day run of recalls from one firm, all answered wrongly by the memory — a burst from one source, not a revision. That is why the monitor **only reports; an alarm does not restart the memory.**

## Result 3 — frozen thresholds are confidently wrong

Before the revision every frozen policy met its target on the hold-out (0.949–0.952 on Chicago, 0.901–0.913 on OSHA). The first 1,000 records after it:

| Stream | Policy | Share answered | Precision |
|---|---|---|---|
| Chicago | CalibRoute, frozen | 0.994 | 0.004 |
| Chicago | MAPIE, frozen | 1.000 | 0.004 |
| Chicago | CalibRoute with its shift check | 0 (all 480 batches flagged) | — |
| Chicago | Retrained and re-thresholded | 0.353 | 0.941 |
| OSHA | CalibRoute, frozen | 0.947 | 0.064 |
| OSHA | MAPIE, frozen | 0.938 | 0.064 |
| OSHA | CalibRoute with its shift check | 0.947 (no batch flagged) | 0.064 |
| OSHA | Retrained and re-thresholded | 0 | — |

The two frozen tools answered almost every record and got fewer than one in ten right. The line to look at is the shift check: it stopped every batch in Chicago and none in OSHA.

```declart Figure 4. Why the same shift check stopped Chicago and not OSHA.
kind = "comparison"

[[columns]]
label = "Chicago"

[[columns]]
label = "OSHA"

[[rows]]
label = "Classifier confidence"
"Chicago" = "Moved after the revision"
"OSHA" = "Same as before"

[[rows]]
label = "Shift check"
"Chicago" = "All 480 batches flagged"
"OSHA" = "None flagged"

[[rows]]
label = "Frozen precision"
"Chicago" = "0.004"
"OSHA" = "0.064"
```

The shift check stopped the frozen policy where the classifier's confidence moved (Chicago) and not where it did not (OSHA). In OSHA the classifier stayed as confident as before, while the codes it pointed to had been renumbered. A change in confidence alone may not reveal such a revision.

The last line matters too. Both ways of choosing again after the revision — the keeper started afresh and the retrained, re-thresholded classifier — stayed near the target, with different coverage (records 1,000–5,000: keeper 0.64 coverage at 0.98 precision on Chicago and 0.07 at 0.93 on OSHA; retrained 0.86 at 0.89 and 0.09 at 0.92). What the result shows is the price of freezing, not that one way beats retraining.

Refitting only the threshold was not enough. With the classifier trained before the revision left as it was, it answered nothing on either stream: while the classifier points at renumbered codes, no threshold can help.

## Result 4 — the reading holds under other targets and classifiers

Is this an accident of the 0.9 target? The study repeated the runs at 0.80 and 0.95. The first 1,000 records after the revision, for the keeper that carried its memory over:

| Stream | Target | Promise | Precision | First alarm after |
|---|---|---|---|---|
| Chicago | 0.80 | 0.923 | 0.426 | 59 records |
| Chicago | 0.90 | 0.940 | 0.441 | 54 records |
| Chicago | 0.95 | 0.956 | 0.518 | 54 records |
| OSHA | 0.80 | 0.780 | 0.006 | 97 records |
| OSHA | 0.90 | 0.869 | 0.007 | 163 records |
| OSHA | 0.95 | 0.888 | 0.014 | 199 records |

The promise broke at every target, and the monitor never fired before the revision. The keeper started afresh kept its promise at all three targets wherever it answered. The frozen tools failed just as badly when the classifier was swapped for naive Bayes or a random forest. These checks were made on the same two streams, so they show that the result does not hang on one setting, not that it holds for every revision.

## What it means

- **An edition is a unit of memory.** Splitting memory where a new edition of the classification is declared was the most direct way to keep the promise — not "always start afresh", but "split where the edition changes".
- **Watch the promise against the outcome.** A simple monitor counting how many answers were right surfaced the problem within a few hundred records without knowing about the revision. It is the safety net for when the edition is not known in advance.
- **A classifier's confidence is not an alarm.** After the renumbering the classifier answered as confidently as before. A check on shifts in confidence missed it; a monitor counting whether answers were actually right noticed.

## Going deeper

The preprint has the full design, the settings of the comparison tools, and what these results do and do not cover. The reproduction kit builds both streams from public data and prints its main tables.

- Preprint: Jung, Kim, Lee, Yoon (2026). *When a code list is revised, a stated precision stops holding: a measurement on two public record streams, and a monitor that notices.* Zenodo. DOI [10.5281/zenodo.24069103](https://doi.org/10.5281/zenodo.24069103)
- Reproduction kit: [gil-replication](https://github.com/iyulab/gil-replication)
- The keeper: [Gil](https://github.com/iyulab/gil)
