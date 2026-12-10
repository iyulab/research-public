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

## How it was done

- **Rules compared**: the rule of iyulab's published specification `LegateAI` 0.1.0 (B0); eight established methods from statistics and quality control (B1–B8), including a single exact test, Wald's sequential probability ratio test, a betting e-process and the 1943 continuous sampling plan CSP-1; and a correction-rate rule taken from another workflow (B9).
- **Matched risk**: rules have different defaults, so comparing them as they come is unfair. Each rule was tuned so that an agent right at the bar (85% agreement) has at most a 5% chance of being placed alone within 1,000 human re-judgments, and the human checking each rule then needs was compared. The correction-rate rule (B9) could not be tuned to this risk at any setting.
- **A controllable test bed**: a synthetic world in which the agent's accuracy, the way reviewers err and how much decisions resemble each other can be set at will, simulated 20,000 times per condition and checked against exact values wherever those can be computed.
- **Pre-registration**: the questions, comparisons and pass criteria were written down and fixed **before** any simulation was run (2026-12-05).

## What it found

1. **An agent below the bar can still be placed alone.** Under the `LegateAI` 0.1.0 rule at its defaults, an agent whose agreement with people is 80% — below the 85% bar — is placed alone at least once within 10,000 decisions with probability 0.3866 (under the specification's sampling of re-judgments). Because a disagreement takes the permission back, over the long run this agent settles 1.25% of decisions alone.
2. **The most efficient rule depends on how you measure it.** For a 95% agent, the median number of human re-judgments needed for promotion ranged from 48 (sequential probability ratio test, B3) to 170 (B7). But B3 failed to promote within 1,000 re-judgments in 13.6% of runs, so its mean was 177.5 — more than the betting rule's (B4) 65.2. The winner on the median is not the winner on the mean.
3. **When reviewers waver, the agreement the gate sees wavers too.** Reviewer inconsistency, inattention and non-response shift the agreement rate the gate reads, and the shift can be large. When reviews go missing more often on the agent's wrong decisions, an agent below the bar can look as if it clears it and be promoted.
4. **Decisions that resemble each other raise the risk sharply.** When decisions within a work session tend to be right or wrong together (mean session length 50, within-session correlation 0.2, re-judgment probability fixed at 20%), the risk that an 80% agent is wrongly promoted within 1,000 re-judgments rose, across the risk-matched rules B0–B8, from 0.0060 or less to between 0.0657 (B1) and 0.8450 (B7). Under the specification's sampling of re-judgments it stayed at 0.0184 or less.

<figure>
<img src="/figures/promotion-gate/recheck-probability.svg" alt="Figure 2. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee (2026), CC BY 4.0." width="830" height="716" loading="lazy">
<figcaption>Figure 2. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee (2026), CC BY 4.0.</figcaption>
</figure>

## What it means

- **Do not choose a promotion rule on its median alone.** A rule that usually finishes quickly can occasionally drag on for a very long time. Look at the median, the mean and the share that never promotes, together.
- **Treat resemblance between decisions on its own.** Treating decisions from the same session as independent badly understates the risk of a wrong promotion. How re-judgments are sampled was the key to keeping that risk bounded.
- **Reviewers are part of the gate.** The gate is only as accurate as the reviews it reads, down to which reviews go missing.

## Going deeper

This page only sketches what iyulab asked and what it found. The definitions of all ten rules, the full results under every condition, and the limits and interpretation are in the original.

- Technical report: Jung, Kim, Lee (2026). *Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk.* Technical report, iyulab. DOI [10.5281/zenodo.24994297](https://doi.org/10.5281/zenodo.24994297)
- The reproduction kit (Python, MIT) and the pre-registration are in the same record.
- Specification under test: [`LegateAI`](https://github.com/iyulab/LegateAI) 0.1.0
