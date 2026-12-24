---
slug: code-list-replacement
lang: en
title: "Does a precision promise hold while codes are replaced over several months?"
summary: "We measured the precision promise of a system that answers only when confident on 230,000 US medical device reports, over six months in which old and new codes were mixed. The average stayed near the promise, but on records whose code was new it promised 0.936 and delivered 0.808."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-25
updated: 2026-12-25
areas: [ai-oversight]
authors: ["Jung, Un Jong"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Does a stated precision hold while a code list is replaced over several months? A preregistered measurement on public medical device reports"
    date: 2026-12-25
    doi: "10.5281/zenodo.25600763"
  - kind: kit
    title: "Reproduction bundle (download → convert → run → tables)"
    doi: "10.5281/zenodo.25600763"
  - kind: software
    title: "Gil (open-source record keeper)"
    url: "https://github.com/iyulab/gil"
related_tech: [gil]
cite_doi: "10.5281/zenodo.25600763"
bibtex: |
  @techreport{jung2026replacement,
    title       = {Does a stated precision hold while a code list is replaced over several months? A preregistered measurement on public medical device reports},
    author      = {Jung, Un Jong},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25600763}
  }
---

A waiter guesses what the regulars will order. They speak up only when sure, and more than nine times out of ten they are right. Then the restaurant changes its menu, and decides to serve the old one alongside the new one for six months.

Six months later the waiter's average has hardly moved. Split the guests in two, though, and the picture changes. With guests who ordered from the old menu the waiter did better than they had claimed; with guests who ordered from the new one they were badly wrong. Only the average of the two looked fine.

The codes used to classify records at work are replaced this way more often than overnight. This study took a real replacement, in the medical device reports of the US Food and Drug Administration (FDA), and measured what happened to the promise of an automatic classifier along the way.

## In one sentence

Over six months of replacement, the promise "at least this share of my answers will be right" **did not break on average by the size fixed in advance (0.05)**: 0.929 promised, 0.926 delivered. But **on records whose code was new, the system promised 0.936 and delivered 0.808.** Look only at the average, and the errors on exactly those new codes stay out of sight.

## Why measure again

An earlier study looked at [codes renumbered in a single day](/en/research/code-list-revision/), and saw the promise break badly: 0.94 and 0.87 promised, 0.44 and 0.007 delivered over the first 1,000 records. The question left open was what happens when old and new codes are mixed for months.

This time three hypotheses and their lines were fixed before any result was seen (a preregistration).

| Hypothesis | Line fixed in advance |
|---|---|
| H1. Memory carried across the replacement breaks the promise | During the switch the promise exceeds the precision by 0.05 or more, and by clearly more than at dates without a replacement |
| H2. Memory started afresh afterwards keeps it | In every range with at least 100 answers, the upper end of the precision interval is at least the promise − 0.02 |
| H3. A monitor notices without being told | It signals between the start and 30 days after the end, and at most once in the 12 months before |

## How it was tested

The sample is 8% of the reports that carry exactly one patient problem code: 233,806 records from September 2019 to August 2021. Seventeen codes that had held 77% of reports in the year before gave way to six new ones.

Notice in the figure that the replacement has two parts. In the mix, new codes are still rare; from the switch on, they exceed 10% of reports.

```declart Figure 1. The four segments. Old and new codes were in use together in the middle two.
kind = "flow"

[[items]]
label = "Memory: from 2019-09, 100,755"

[[items]]
label = "Mix: from 2020-09, 23,454"
emphasis = "primary"

[[items]]
label = "Switch: from 2020-11, 40,421"
emphasis = "primary"

[[items]]
label = "After: from 2021-03, 69,176"
```

The system measured is a published release, 0.10.0, of iyulab's open-source record keeper [Gil](https://github.com/iyulab/gil). It replays settled records in order, picks thresholds that meet a target precision of 0.9, and picks them again as records accumulate. All arms are the same system; they differ only in **the memory they start with**. The same arms were run at two dates with no replacement, as controls.

## Result 1 — the average stayed near the promise

| Arm | Segment | Answered | Precision | Promise | Gap (95% interval) |
|---|---|---|---|---|---|
| Carried | Mix | 13,646 | 0.958 | 0.953 | −0.005 [−0.008, −0.002] |
| Carried | Switch | 21,446 | 0.926 | 0.929 | **+0.002** [−0.001, +0.006] |
| Carried | After | 41,980 | 0.975 | 0.969 | −0.006 [−0.008, −0.005] |
| Fresh | Switch | 21,535 | 0.953 | 0.951 | −0.002 [−0.005, +0.001] |

The gap is the promise minus the precision. H1 was not supported. That does not mean a gradual replacement is safe. One manufacturer tends to file many similar reports at once. When whole manufacturers are resampled instead of single records, the interval widens to −0.026 to +0.063, and 0.05 lies inside it. **A break of the size fixed in advance was not observed, but it is not ruled out.**

## Result 2 — the new codes were hidden behind the average

Split the answers given during the switch by the code each record was later settled with, and another picture appears.

| Settled code | Records | Answer rate | Precision | Promise |
|---|---|---|---|---|
| New | 17,344 | 0.340 | **0.808** | **0.936** |
| Old | 14,516 | 0.728 | 0.973 | 0.930 |
| Other | 8,561 | 0.582 | 0.967 | 0.917 |

Answers on new-code records were 27.5% of all answers and 71.7% of all errors. On the other records the system did better than it promised, and that made up for the errors in the average.

The early weeks are starker. In the 76 days of the mix, the carried memory answered 193 new-code records and got **13 right** (0.067). The fresh memory answered 163 and realized 0.853.

This split was not a hypothesis; it was found by dividing the results. Rare codes are answered poorly even without a replacement, so the 0.067 cannot all be blamed on it. And at the moment of answering, nobody knows that a record will be settled with a new code, so a rule such as "don't answer new codes" is no simple fix.

## Result 3 — fresh memory kept its promise, and the monitor was late

- **Fresh memory met its line (H2).** Over its first 1,000 records, however, it promised 0.991 and delivered 0.966. A new memory, too, thinks a little too well of itself at first.
- **The monitor met its line (H3).** It signals when fewer than 75 of the last 100 answers are right. It signalled once, 154 days after the replacement began, and not in the 18 months before.

That one signal came at 74 right answers; one more and it would have stayed silent. It was quiet for the first 76 days, when the new codes were answered worst. In the earlier study, where the codes changed overnight, it took 54 and 163 records. When codes change gradually, a monitor that watches the average is late as well.

## How far this goes

The report records where it did not keep its own rules, and so do we.

- **One validity condition is not met as registered.** It said that no input contains the name of the correct code. In 6.0% of the records the narrative did. The registration also said that no result table is published if a condition fails. The author read the condition as "no value of the code field reaches the input", published the tables, and states in the report when and in what order that was decided. Leaving those records out gives the same three verdicts, but does not turn the condition into one that was met.
- **It is one replacement, one data source and one system.** Every correct code was assumed to come back at once.
- **It is not an independent evaluation.** The same organization made the system and the study. The registration was fixed in the organization's private repository, so its time cannot be checked from outside.

## What it means

- **During a replacement, compare promise and precision code by code.** A single average hides the errors on new codes.
- **A slow replacement can be harder to notice.** Nothing collapses, and the place where it goes wrong stays hidden.
- **"Did not cross the line" is not "no problem".** When records come from a few sources, a large count is not certainty.

## Going deeper

The report also has the results of six other yearly revisions, the tables without the records that contain a code's name, and the list of departures from the registered plan. The reproduction bundle holds the hash of every downloaded file and a script that runs all steps with one command. The FDA has since replaced some files, so a few of the secondary streams can no longer be rebuilt exactly from what is on offer today.

- Technical report: Jung (2026). *Does a stated precision hold while a code list is replaced over several months? A preregistered measurement on public medical device reports.* Technical report, iyulab. DOI [10.5281/zenodo.25600763](https://doi.org/10.5281/zenodo.25600763)
- Runner: [gil-replication](https://github.com/iyulab/gil-replication)
- Record keeper: [Gil](https://github.com/iyulab/gil)
