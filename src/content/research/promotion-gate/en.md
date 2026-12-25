---
slug: promotion-gate
lang: en
title: "When can an AI agent be left to decide on its own?"
summary: "One way to decide is to have a person judge a sample of the agent's decisions again without seeing its answers, and to hand over the work once they agree often enough. We compared ten such rules at the same level of risk. Agents below the bar often got through, and the risk jumped when similar decisions came in runs."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-09
approved: 2026-12-17
updated: 2026-12-25
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk"
    date: 2026-12-25
    doi: "10.5281/zenodo.24994296"
  - kind: kit
    date: 2026-12-16
    title: "Reproduction kit (Python · MIT)"
    doi: "10.5281/zenodo.24994296"
  - kind: preregistration
    date: 2026-12-05
    title: "Pre-registration v0.3 (fixed 2026-12-05)"
    doi: "10.5281/zenodo.24994296"
related_tech: [legateai]
cite_doi: "10.5281/zenodo.24994296"
bibtex: |
  @techreport{jung2026promotion,
    title       = {Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk},
    author      = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.24994296}
  }
---

Suppose an AI agent reads customer messages and decides whether to give a refund. At first it only makes suggestions and a person checks each one. A few weeks later, when the suggestions seem mostly right, someone asks whether it could handle these by itself now.

One way to settle that "now" is to draw some of the agent's decisions at random and have a person judge them again. The person does not see the agent's answer, because it is easy to go along with an answer one has already seen. If the two agree often enough, the agent is left to make that kind of decision alone. The sampling goes on afterwards, and when a disagreement turns up, the agent goes back to asking.

[LegateAI](https://github.com/iyulab/LegateAI), a specification we have published, contains a rule of this sort. Statistics and quality control have several others that do a similar job. To find out which is better, we put ten of them, ours included, under the same conditions.

## Imaginary agents whose accuracy we know

This is hard to test on real agents. Nobody knows how often a real agent is truly right, so nobody can tell whether a rule stopped the right ones. We made imaginary agents whose accuracy we set ourselves and ran each condition 20,000 times. The questions, the way of comparing and the criteria were written down and fixed before the runs.

The bar was an agreement rate of 0.85: an agent that reaches the same judgment as a person at least eighty-five times in a hundred is good enough. The agent to watch is the one at 0.80. It is a little below the bar, and a rule ought to stop it.

## Agents below the bar get through

Version 0.1.0 of our rule opens the gate when a cautious estimate of the agreement rate is above 0.85 and there have been at least twenty re-judgments since the last disagreement. That sounds strict. Yet over 10,000 decisions, an agent at 0.80 got through at least once with a probability of 0.3866. If 20% of decisions are re-judged at a constant rate instead, that rises to 0.8247. Every re-judgment is one more chance to pass.

Getting through once does not mean staying through. At the first disagreement the agent goes back to asking. Over the long run it handles 1.25% of its decisions alone, and about 25 in every 10,000 decisions are wrong ones made that way. The gate leaks, but it closes again soon. Whether that is acceptable depends on the work being handed over.

<figure>
<img src="/figures/promotion-gate/recheck-probability.svg" alt="Figure 1. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee, Yoon (2026), CC BY 4.0." width="830" height="716" loading="lazy">
<figcaption>Figure 1. Probability of being placed alone within 10,000 decisions against true agreement, per rule (Figure 1 of the report). Source: Jung, Kim, Lee, Yoon (2026), CC BY 4.0.</figcaption>
</figure>

## Two answers to which rule is fastest

Each rule comes with its own defaults, and compared as they are, the lenient ones look fast. So we first adjusted all of them so that an agent exactly at the bar would get through within 1,000 re-judgments with a probability of at most 0.05. Then we counted how many re-judgments each needed to let through a good agent, one at 0.95. Four of them are shown here.

| Rule | Median | Mean | Not through within 1,000 |
|---|---|---|---|
| Sequential probability ratio test | 48 | 177.5 | 0.136 |
| Betting | 52 | 65.2 | 0.000 |
| Group sequential design, 100 at a time | 100 | 112.4 | 0.000 |
| Our rule, adjusted | 170 | 227.5 | 0.006 |

Going by the median, the sequential probability ratio test is fastest. It is the classic of the field, devised in the 1940s for inspecting war supplies. But about one time in seven it had reached no conclusion after 1,000 re-judgments. Once those cases are counted in the mean, the betting method needs far fewer. It keeps placing small bets that the agent is above the bar, and opens the gate when the stake has grown too large to be luck. Our own rule, adjusted to the same risk, was on the slow side by either measure.

## Where the unanswered cases go

We put the person into the test as well. People make mistakes, and when they are busy they skip cases. Skipping does little harm if it happens evenly. But awkward cases are the ones that tend to be put off, and they are also the ones an agent tends to get wrong.

We set up a situation where answers went missing three times as often on decisions the agent had got wrong. An agent at 0.80 then looked like 0.889. Even the betting method, adjusted for a risk of 0.05, let it through with a probability of 0.6953. Without that pattern the figure was 0.0014. However carefully the statistical rule is chosen, it is no use if nobody keeps track of the cases left unanswered.

## When twenty right answers are really one

All of this assumes that each decision is right or wrong independently of the others. Real agents are not like that. If an agent misreads the situation in a conversation with one customer, its decisions in that conversation go wrong one after another, and if it reads it well, they all go right. Twenty agreements in a row, all from one conversation, are closer to a single agreement.

We made decisions within a stretch of work, 50 on average, resemble each other weakly, with a correlation of 0.2. For the eight risk-adjusted rules that re-judge 20% of decisions, an agent at 0.80 had been getting through with a probability of no more than 0.006. With the resemblance added, it was between 0.0657 and 0.5381. The method that re-judges every decision until the gate opens did worse still: 0.0037 became 0.8450. Looking at more decisions seems safer, but looking at them one after another means seeing many similar ones from the same stretch.

With the sampling our specification uses, the risk of the adjusted rules stayed at or below 0.0184. It samples more often after a disagreement and less often while agreements continue. It would be wrong to call this a solution, though. Sampling heavily after disagreements fills the sample with wrong decisions, and an agent whose real rate is 0.80 looks like 0.645 on average. Part of why the gate leaks less is that it takes the agent to be worse than it is. Under most of the rules, agents at 0.90, which deserved to pass, passed less often too.

A sample that leans one way can be corrected if the probability of each draw is recorded. Decisions that resemble each other can be handled by, for instance, counting a stretch of work as one. Which rule does both without asking too much of the people involved is not something this comparison covers. And because the agents were imaginary, how alike decisions are in real work has yet to be measured.

---

The original is the technical report [*Promotion gates driven by blind human re-judgment: a synthetic comparison at matched risk*](https://doi.org/10.5281/zenodo.24994296) (Jung, Kim, Lee, Yoon, 2026). The definitions of the ten rules, the tables for every condition, the preregistration and the Python code that rebuilds the tables and figures are in the same record. The rule we tested is that of LegateAI 0.1.0; its sampling was partly revised in 0.2.0. One of the criteria fixed beforehand, on how closely the simulations had to match computed values, was not met as registered in the runs with changed conditions; the report explains what happened.
