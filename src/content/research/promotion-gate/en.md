---
slug: promotion-gate
lang: en
title: "When may an AI agent decide alone? Comparing promotion gates driven by blind human re-judgment"
summary: "We compared ten rules that let an AI agent decide without asking once a person's blind re-judgment of a random sample agrees often enough, on synthetic data and at matched risk."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-09
updated: 2026-12-09
approved: 2026-12-10
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk"
    date: 2026-12-09
    doi: "10.5281/zenodo.24994297"
  - kind: kit
    date: 2026-12-09
    title: "Reproduction kit (Python · MIT)"
    doi: "10.5281/zenodo.24994297"
  - kind: preregistration
    date: 2026-12-05
    title: "Pre-registration v0.3 (fixed 2026-12-05)"
    doi: "10.5281/zenodo.24994297"
related_tech: [legateai]
cite_doi: "10.5281/zenodo.24994297"
bibtex: |
  @techreport{jung2026promotion,
    title       = {Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk},
    author      = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.24994297}
  }
---

## In one sentence

We compared ten rules that decide **when an AI agent may settle a kind of decision without asking a person**, on synthetic data and **after matching them to the same risk**. The study does not say that any rule is safe; it computes how each rule behaves, and how much human checking it needs, under stated conditions.

## The question

A common way to hand work to an AI agent is to have it ask a person every time at first, and to let it act alone once it has proven itself. The hard part is deciding **when it has proven itself**. Grant autonomy too early and an agent that is not good enough makes wrong decisions on its own; grant it too late and people keep checking forever.

The report calls such a rule a **promotion gate**. A random sample of the agent's decisions is re-judged by a person who does **not see the agent's answer** (blind re-judgment). Once agreement has built up enough, the agent settles that kind of decision alone; after a disagreement, it goes back to asking.

<figure class="concept">
<picture><source media="(max-width: 640px)" srcset="/figures/promotion-gate/concept-tall-en.svg"><img src="/figures/promotion-gate/concept-en.svg" alt="Figure 1. A promotion gate. A random share of the agent's decisions is re-judged by a person who does not see the agent's answer; once agreement builds up the agent decides alone, and after a disagreement it goes back to asking." width="640" height="300"></picture>
<figcaption>Figure 1. A promotion gate. A random share of the agent's decisions is re-judged by a person who does not see the agent's answer; once agreement builds up the agent decides alone, and after a disagreement it goes back to asking.</figcaption>
</figure>

## How it was done

- **Rules compared**: the rule of iyulab's published specification `LegateAI` 0.1.0 (B0); eight established methods from statistics and quality control (B1–B8), including a single exact test, Wald's sequential probability ratio test, a betting e-process and the 1943 continuous sampling plan CSP-1; and a correction-rate rule taken from another workflow (B9).
- **Matched risk**: rules have different defaults, so comparing them as they come is unfair. Each rule was tuned so that an agent right at the bar (85% agreement) is placed alone within 1,000 human re-judgments with probability at most 5%, and the human checking each rule then needs was compared. These matched values exist for the comparison; they are not recommended settings. The correction-rate rule (B9) cannot be brought to this risk by any setting and is left out of this comparison.
- **Synthetic data**: no real workload. In a simulated world where the agent is right with a fixed probability and the reviewer errs in modelled ways, every condition was run 20,000 times, and simulated values were checked against exact computation wherever one exists.
- **Pre-registration**: the questions, the comparisons and the study's own pass lines were fixed **before** any simulation ran (2026-12-05).

## What it found

All results hold only under the synthetic conditions above.

1. **An agent below the bar can still be promoted.** With `LegateAI` 0.1.0 at its defaults, an agent that agrees with people 80% of the time — below the 85% bar — is placed alone at least once within 10,000 decisions with probability 0.3866 (with re-judgments drawn by the specification's rule). Because promotion is withdrawn after a disagreement, over the long run that agent settles 1.25% of decisions alone.
2. **«Which rule needs the least checking» depends on how you measure.** At matched risk, the median number of re-judgments needed to promote an agent with 95% agreement ranged from 48 (sequential probability ratio test, B3) to 170 (B7). But B3 failed to promote within 1,000 re-judgments in 13.6% of runs, so its mean, 177.5, is higher than the betting e-process (B4) at 65.2. The median and the mean order the rules differently.
3. **The reviewer's condition changes the agreement the gate observes.** Inconsistency, inattention and non-response only shift the agreement the gate reads — an effect derived in the pre-registration before any simulation — but the shift can be large. When wrong decisions go unanswered more often, an agent below the bar can look qualified and be promoted.
4. **Decisions that resemble each other raise the risk sharply.** When decisions in one work session tend to be right or wrong together (mean session length 50, intra-session correlation 0.2, constant re-judgment probability 20%), the risk that an agent with 80% agreement is promoted within 1,000 re-judgments rose for the matched rules B0–B8 from at most 0.0060 to between 0.0657 (B1) and 0.8450 (B7); under the specification's draw rule it was at most 0.0184. That such dependence raises risk was already known, from work on continuous sampling plans since the 1980s among others; this study computes its size for these rules.

<figure>
<img src="/figures/promotion-gate/recheck-probability.svg" alt="Figure 2. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee (2026), CC BY 4.0." width="830" height="716" loading="lazy">
<figcaption>Figure 2. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee (2026), CC BY 4.0.</figcaption>
</figure>

## What the study does not claim

The report sets its own ceiling: it does **not** say that any rule is safe, that any rule reduces burden in practice, that anything here is a first, or that blinding prevents bias.

- The world is synthetic. Nothing follows about a real workload, reviewer or deployment.
- The specification under test (`LegateAI`) and the study come from the same organization; the evaluation is not independent.
- The code, the analysis and the text were written by language-model agents under the direction of the person responsible.

## How the work was kept honest

- **A missed pass line is reported as missed.** The pre-registered line P1 — every simulated cell within three standard errors of its computed value — is not met in some conditions, and the report says so. The 21 comparisons that missed it were run once more with new seeds and more runs, against criteria written down first, and all fell inside; 3 more found later were treated the same way, with the same outcome. The verdict on the pass line was not changed.
- **Unregistered analyses are labelled as such.** Comparisons added after results were seen are marked separately.
- **Anyone can recompute it.** The reproduction kit rebuilds every table and figure.

## Source · reproduction · citation

- Technical report: Jung, Kim, Lee (2026). *Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk.* Technical report, iyulab. DOI [10.5281/zenodo.24994297](https://doi.org/10.5281/zenodo.24994297)
- The reproduction kit (Python, MIT) and the pre-registration are in the same record.
- Specification under test: [`LegateAI`](https://github.com/iyulab/LegateAI) 0.1.0
