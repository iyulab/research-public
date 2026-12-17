---
slug: promotion-gate
lang: en
title: "When may an AI agent decide alone? Comparing promotion gates driven by blind human re-judgment"
summary: "We compared ten rules that let an AI agent decide without asking once a person's blind re-judgment of a random sample agrees often enough, on synthetic data and at matched risk."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-09
approved: 2026-12-10
updated: 2026-12-17
updates:
  - date: 2026-12-17
    note: "Revised to follow version 2 of the report. No result changed; the risk under dependent decisions is now given separately for B7, which re-judges every decision."
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk"
    date: 2026-12-16
    doi: "10.5281/zenodo.25249949"
  - kind: kit
    date: 2026-12-16
    title: "Reproduction kit (Python · MIT)"
    doi: "10.5281/zenodo.25249949"
  - kind: preregistration
    date: 2026-12-05
    title: "Pre-registration v0.3 (fixed 2026-12-05)"
    doi: "10.5281/zenodo.25249949"
related_tech: [legateai]
cite_doi: "10.5281/zenodo.25249949"
bibtex: |
  @techreport{jung2026promotion,
    title       = {Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk},
    author      = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25249949}
  }
---

No company hands a new employee every sign-off on day one. At first they check everything with a manager, and once they have proven themselves they start handling small things alone. But when, and on what evidence, do we decide someone has proven themselves?

The same question comes up when work is handed to an AI agent. The method examined here works like this: pick a few of the agent's decisions at random and have a person decide them again without seeing the agent's answer — much like a second teacher re-marking an exam without seeing the first mark. If the two agree often enough, the agent is left to work alone; if they disagree, it goes back to asking.

The hard part is "often enough". Too lenient, and an agent that is not yet good enough works unsupervised; too strict, and people end up checking forever. This study put ten rules for drawing that line side by side under the same conditions.

## In one sentence

We put ten rules for deciding when an AI agent may stop asking a person **on the same footing of risk** and compared them head to head. Three conclusions stand out: an agent below the bar can still be promoted; which rule needs the least checking depends on how you measure it; and when similar decisions travel together, the risk of a wrong promotion jumps more than tenfold, and in places more than a hundredfold.

## What a promotion gate is

The report calls such a rule a **promotion gate**. A random sample of the agent's decisions is re-judged by a person who does **not see the agent's answer** (blind re-judgment). Once agreement has built up enough, the agent settles that kind of decision alone; after a disagreement, it goes back to asking.

<figure class="concept">
<picture><source media="(max-width: 640px)" srcset="/figures/promotion-gate/concept-tall-en.svg"><img src="/figures/promotion-gate/concept-en.svg" alt="Figure 1. A promotion gate. A random share of the agent's decisions is re-judged by a person who does not see the agent's answer; once agreement builds up the agent decides alone, and after a disagreement it goes back to asking." width="640" height="300"></picture>
<figcaption>Figure 1. A promotion gate. A random share of the agent's decisions is re-judged by a person who does not see the agent's answer; once agreement builds up the agent decides alone, and after a disagreement it goes back to asking.</figcaption>
</figure>

Promotion is not a status granted once and for all. An agent that settles decisions alone goes back to asking after a single disagreement on a re-judgment, or when a person corrects one of its decisions.

```declart Figure 2. The two states a promotion gate moves between. Promotion can be withdrawn.
kind = "state"

[[states]]
id = "ask"
label = "Ask a person"
role = "initial"

[[states]]
id = "alone"
label = "Decide alone"

[[transitions]]
from = "ask"
to = "alone"
trigger = "agreement clears the bar"

[[transitions]]
from = "alone"
to = "ask"
trigger = "disagreement or correction"
type = "exception"
```

## The rules on trial

**B0 — the rule of iyulab's public specification `LegateAI` 0.1.0.** A kind of decision is settled alone once at least 20 judged re-judgments have been counted since the latest *narrowing* (a disagreement, or a person's correction of a decision settled alone) and the Wilson lower bound of agreement over the latest 30 is at least 0.85. The rule also decides which decisions go to re-judgment: the probability starts at 0.2, falls as agreements run on (floor 0.02) and rises again when the latest five judged re-judgments contain a disagreement (ceiling 1).

**Nine rules to compare it with.** B1–B8 come from statistics and quality control; B9 is a correction-rate rule taken from a recent study.

| Rule | Method |
|---|---|
| B1 | Single exact test after 100 judged re-judgments |
| B2 | Wilson bound checked repeatedly, without reset |
| B3 | Wald's sequential probability ratio test (SPRT) |
| B4 | Betting e-process (the primary alternative) |
| B5 | Mixture likelihood-ratio e-value |
| B6 | Group-sequential design |
| B7 | Continuous sampling plan CSP-1 — checks every decision until promotion |
| B8 | Closed windows of 100 with repeated-test spending |
| B9 | Another study's correction-rate rule — 20% of decisions reviewed, not blind |

## How they were compared

**Three questions.** Q1: how often is an agent below the bar (agreement 0.85) promoted within a horizon, and how much does it then settle alone? Q2: at matched risk, how many re-judgments does each rule need? Q3: do conditions specific to this setting — an unsteady reviewer, sparse decision kinds, agent revisions, dependence between decisions — change those answers?

**Matching the risk.** Each rule has different defaults, so a raw comparison would not be fair. Each rule's tuning parameter was set so that an agent just at the bar (agreement 0.85) is placed alone within 1,000 re-judgments with probability at most 0.05, and the re-judgment burden was compared at that point. The matched values serve the comparison; they are not settings to use.

**A world where every condition can be turned.** A synthetic world in which the agent's accuracy, the reviewer's errors and the dependence between decisions can be set at will; 20,000 simulated runs per condition. Where a rule allows an exact computation (Markov chains, recursion), the simulations were checked against it.

**Decided first, run second.** The questions, the comparison and the pass lines were fixed in a pre-registration **before** any simulation ran (2026-12-05), and analyses added after seeing results are marked as such. The reproduction kit rebuilds every table and figure in the report.

## Result 1 — an agent below the bar can still end up deciding alone

B0 at its defaults: the probability of being placed alone at least once, by agreement, and the long-run share of decisions settled alone. The two constant re-judgment probabilities (0.2 and 0.02) are over 10,000 decisions.

| True agreement | Within 1,000 re-judgments | Re-judgment prob. 0.2 | Re-judgment prob. 0.02 | Long-run share settled alone |
|---|---|---|---|---|
| 0.70 | 0.0369 | 0.0726 | 0.0072 | 0.06% |
| **0.80** | **0.5813** | **0.8247** | 0.1507 | **1.25%** |
| 0.85 | 0.9660 | 0.9988 | 0.4666 | 4.66% |
| 0.90 | 1.0000 | 1.0000 | 0.8843 | 15.17% |

An agreement of 0.80 is below the bar of 0.85. Even so, with re-judgments drawn by the specification's rule, this agent is placed alone at least once within 10,000 decisions with probability 0.3866 (computed exactly), and with a constant re-judgment probability of 0.2 the figure is 0.8247. Because promotion is withdrawn, the long-run share it settles alone is only 1.25% — 24.97 wrong decisions settled alone per 10,000, in alone spells of 250 decisions on average.

<figure>
<img src="/figures/promotion-gate/recheck-probability.svg" alt="Figure 3. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee, Yoon (2026), CC BY 4.0." width="830" height="716" loading="lazy">
<figcaption>Figure 3. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee, Yoon (2026), CC BY 4.0.</figcaption>
</figure>

## Result 2 — "the most efficient rule" depends on how you measure

Judged re-judgments to first promotion at matched risk: median, the share that never promotes within 1,000, and the mean cut off at 1,000.

| Rule | Agreement 0.90: median / not promoted / mean | Agreement 0.95: median / not promoted / mean |
|---|---|---|
| B0 | beyond horizon / 0.573 / 776.7 | 170 / 0.006 / 227.5 |
| B1 | beyond horizon / 0.673 / 706.0 | 100 / 0.064 / 157.8 |
| B2 | 249 / 0.005 / 291.5 | 71 / 0.000 / 78.9 |
| B3 | beyond horizon / 0.682 / 701.3 | **48** / 0.136 / 177.5 |
| B4 | 249 / 0.069 / 348.9 | 52 / 0.000 / **65.2** |
| B5 | 255 / 0.019 / 312.9 | 54 / 0.000 / 66.7 |
| B6 | 200 / 0.261 / 393.0 | 100 / 0.000 / 112.4 |
| B7 | beyond horizon / 0.573 / 776.7 | 170 / 0.006 / 227.5 |
| B8 | 400 / 0.400 / 545.3 | 100 / 0.000 / 108.5 |

```mermaid Figure 4. Median re-judgments to promotion for an agent at agreement 0.95. Lower bars promote with fewer checks.
xychart-beta
  x-axis [B0, B1, B2, B3, B4, B5, B6, B7, B8]
  y-axis "Re-judgments (median)" 0 --> 180
  bar [170, 100, 71, 48, 52, 54, 100, 170, 100]
```

By median the sequential probability ratio test (B3) is the cheapest at 48. But B3 fails to promote within 1,000 in 13.6% of runs, so its mean, 177.5, is higher than the betting e-process's (B4) 65.2. At agreement 0.90 the group-sequential design (B6) likewise has a lower median than B4 (200 against 249) and a higher mean (393.0 against 348.9). **An order by median is not an order by mean.**

At its matched value B0's minimum count becomes 49, and counted in re-judgments B0 is then the same rule as B7, so their rows are equal. The correction-rate rule (B9) could not be matched at all — even at its strictest setting its risk is 0.2052 — and is left out of this comparison.

## Result 3 — the reviewer and the mix of decisions are part of the gate

**An unsteady reviewer moves the agreement the gate sees.** Reviewer inconsistency, inattention and non-response all shift the agreement a gate reads, and the shift can be large. When wrong decisions went unanswered three times as often as right ones (0.6 against 0.2), an agent with true agreement 0.80 looked like 0.889 to the gate, and its chance of promotion within 1,000 re-judgments jumped to 0.9998 for B0 and 0.6953 for B4 (against 0.5813 and 0.0014 without such non-response). An agent that always says "yes" was promoted by B0 with probability 0.5856 when the base rate was 0.80.

**Sparse kinds and agent revisions.** With 20 decision kinds, only the most frequent below the bar (0.80), the chance that at least one unqualified kind is settled alone within 10,000 decisions was 0.1033 for B0. With a new agent revision every 5,000 decisions and agreement falling from 0.95 to 0.80 at the first one, the chance of being placed alone was 0.9971 in the first revision and 0.1987 in the last. The experiment let the re-judgment record carry over between revisions, as `LegateAI` 0.1.0 does; its maintainers said this was not intended, and release 0.2.0 changed the draw rule.

**Decisions that resemble each other inflate the risk sharply.** When decisions in the same work session tend to be right or wrong together (sessions of mean length 50, within-session correlation 0.2, re-judgment probability fixed at 0.2), the false-promotion risk of an agent at 0.80 rose sharply for every risk-matched rule. For the eight rules that re-judge a fixed 20% of decisions (B0–B6 and B8) it went from at most 0.0060 to between 0.0657 (B1) and 0.5381 (B0). For B7, which re-judges every decision until promotion, it went from 0.0037 to 0.8450.

Under the specification's draws the risk stayed at or below 0.0184, but not for free. Those draws pick more decisions when disagreements appear, so the gate reads a lower agreement than the agent really has (0.645 on average for an agent at 0.80). Most of the matched rules then also promoted an agent at 0.90, which clears the bar, less often.

## What it means

- **Don't pick a promotion rule by its median alone.** A rule that usually finishes quickly can occasionally drag on for a very long time. Look at the median, the mean and the share that never promotes together.
- **Dependence between decisions needs its own treatment.** Treating decisions from one session as independent badly understates the risk of a wrong promotion. How re-judgments are drawn also changes the agreement a gate reads, so look at the risk of a wrong promotion together with how often agents that clear the bar are promoted.
- **The reviewer is part of the gate.** A gate's verdict is only as accurate as the reviewer's answers, down to which answers go missing.

## Going deeper

The report gives the exact definitions and tuning of all ten rules, the tables and figures for every condition, the comparison with the pre-registration, and what these results do and do not cover.

- Technical report: Jung, Kim, Lee, Yoon (2026). *Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk.* Technical report, iyulab. DOI [10.5281/zenodo.25249949](https://doi.org/10.5281/zenodo.25249949)
- The reproduction kit (Python, MIT) and the pre-registration are in the same record.
- Specification under test: [`LegateAI`](https://github.com/iyulab/LegateAI) 0.1.0
