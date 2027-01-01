---
slug: verdict-dependence
lang: en
title: "Are twenty approvals twenty pieces of evidence?"
summary: "We looked at 38,729 public verdicts in which people approved or sent back code changes made by AI agents. Verdicts given on the same day were slightly more alike. But what moved a rule that grants autonomy by counting approvals was how much reviewers differ in their approval rates, and hardly the order of the verdicts."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-27
updated: 2026-12-27
approved: 2026-12-28
areas: [ai-oversight]
authors: ["Jung, Un Jong"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "How dependent are people's successive verdicts on the work of AI agents? A measurement on public review records"
    date: 2026-12-27
    doi: "10.5281/zenodo.25671346"
  - kind: kit
    date: 2026-12-27
    title: "Reproduction kit (Python · MIT)"
    doi: "10.5281/zenodo.25671346"
  - kind: preregistration
    date: 2026-12-25
    title: "Pre-registration (fixed 2026-12-25)"
    doi: "10.5281/zenodo.25621237"
related_tech: [legateai]
cite_doi: "10.5281/zenodo.25671346"
bibtex: |
  @techreport{jung2026verdicts,
    title       = {How dependent are people's successive verdicts on the work of AI agents? A measurement on public review records},
    author      = {Jung, Un Jong},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25671346}
  }
---

A team has handed some of its code changes to an AI agent. The agent proposes a change, and the team lead reads it and approves it or sends it back. One day the record shows twenty approvals in a row. Can the lead stop looking at changes like these?

If the twenty came one at a time over a month, that is fairly good evidence. If they were twenty similar typo fixes approved within an hour on a Friday afternoon, it is another story. The record says "20 approvals" either way, but the second tells us little more than that the agent is good at fixing typos.

Rules that widen an agent's autonomy usually count approvals. For a count to work as evidence, each verdict has to be independent of the others. How independent are they really? In [an earlier study](/en/research/promotion-gate/) we showed by simulation that such rules become much riskier when decisions resemble each other, but we did not know how alike they are in real records. This time we measured it.

## 38,729 public code reviews

We used AIDev, a public dataset of the changes AI agents proposed on GitHub and the reviews they received. We kept only the first verdict a person gave on each change and left out reviews by bots and reviews of one's own work. The verdicts one person gave on one agent in one repository were put in order of time, and only runs of at least twenty were used. That left 38,729 verdicts by 713 people in 442 repositories, in 784 such lines.

The question, the calculation and the way the result would be read were fixed in a public record before we opened anyone's verdicts, so that we could not choose a convenient reading after seeing the numbers.

## Verdicts on the same day are a little more alike

The record of someone who approves easily is full of approvals anyway. Comparing people with each other would make this habit look like dependence. So we cut each person's record into stretches of ten and asked only whether two neighbouring verdicts were the same, comparing neighbours from the same day with neighbours on either side of a change of date.

Same-day neighbours were equal about 1.6 percentage points more often, with a 95% interval from 0.9 to 2.4. In ten further analyses, with stretches of another length, another starting hour for the day, the largest repository left out and so on, the direction stayed the same.

There can be several reasons. One verdict may have carried over into the next, or similar changes may have arrived on the same day. Without verdicts that followed one another within 60 seconds, the difference falls to 1.1 points. About a third of it came from changes handled in quick succession.

## What moved the rule was how reviewers differ

What does likeness of this size do to an actual rule? We fed the records, in order, into the rule of version 0.1.0 of [the autonomy specification](/en/technology/legateai/) we have published. It counts an approval as agreement and grants autonomy once there are at least twenty agreements in a row and a cautious estimate of the agreement rate is above 85%.

The rule opened at least once in 60.5% of the 784 lines. When all verdicts were shuffled and dealt out again, it opened in 27.4%. To see what made the difference, we shuffled within narrower and narrower limits, which brought the features of the real record back one at a time.

```mermaid Figure 1. Share of lines in which autonomy was granted at least once (%). Starting from fully shuffled records, the approval rates that differ by person and repository, slow change over time, and the order of neighbouring verdicts were restored in turn. Data: Jung (2026), CC BY 4.0.
xychart-beta
  x-axis ["All shuffled", "Approval rates", "Slow change", "Real order"]
  y-axis "Share (%)" 0 --> 70
  bar [27.4, 57.6, 60.2, 60.5]
```

Nearly all of the rise is in the second bar. Restoring the approval rate of each line added 30.2 points. The order of neighbouring verdicts added 0.3, and its interval includes zero, so it is hard to say there was any effect at all.

A small calculation shows why. If every reviewer approves 86% of the time, the chance that the first twenty are all approvals is 0.86²⁰, about 4.9%. Now let half of them approve 99% and the other half 73%. The average is still 86%. But nearly 82% of the first group reach twenty and almost none of the second do, which makes about 41% together. With the same average, the gate opens far more often when people differ. Where it opens easily, the agent may be excellent, or the reviewer may be lenient.

## The person more than the repository

Where do these differences in approval rate sit? On a wider set of 4,395 lines with at least five verdicts, we calculated how strongly two verdicts correlate depending on what they share. Zero means no relation, and one means always the same.

| Two verdicts share | Correlation | 95% interval |
|:---|---:|---:|
| person, repository and agent | 0.34 | 0.32 to 0.36 |
| the person, in another repository | 0.23 | 0.16 to 0.30 |
| the repository, with another person | 0.06 | 0.04 to 0.09 |

One person's verdicts in different repositories were more alike than two people's verdicts in the same one. We did not test the difference between the two figures, but they suggest that a record of approvals carries the reviewer's standards as well as the agent's ability. What happens when two people disagree about the same change is the subject of [the next study](/en/research/reviewer-record/).

## Before counting approvals

If you look at a record of approvals to decide whether to give an agent more freedom, split it by person before adding it up. Twenty approvals from someone who hardly ever sends anything back do not weigh the same as twenty from someone who often does. Approvals that came in bunches on one day can be marked too, to see whether the conclusion holds without them.

These records cannot tell us whether an approval was right. Approving after seeing the agent's answer is also different from reaching the same answer without seeing it. Blind re-judgment is better ground for handing over a decision, and even then the record should say who judged. In this measurement the likeness within a day was small and the differences between people were large. Knowing whose agreement is being counted comes before refining the statistics of the rule.

---

The original is the technical report [*How dependent are people's successive verdicts on the work of AI agents? A measurement on public review records*](https://doi.org/10.5281/zenodo.25671346) (Jung, 2026). The definitions, all the tables, the limits and the Python code that repeats the calculations are in the same record. The data are the first verdicts given by people in [AIDev](https://huggingface.co/datasets/hao-li/AIDev) (Li, Zhang, Hassan, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The calculation without verdicts 60 seconds apart was added after the results were seen, and the example with 86% and 99% was calculated for this article.
