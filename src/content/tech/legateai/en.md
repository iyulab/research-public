---
id: legateai
lang: en
dek: "A specification and library that sort out what an AI agent may settle alone and what it must ask, and widen what it is trusted with only as far as agreement has been shown."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/LegateAI#readme"
  - label: "The method (how it works)"
    url: "https://github.com/iyulab/LegateAI/blob/main/docs/method.md"
  - label: "Records specification"
    url: "https://github.com/iyulab/LegateAI/blob/main/docs/spec.md"
approved: 2026-12-18
---

Picture a manager who leaves the office in an employee's hands while travelling. If the employee phones to ask about tidying a desk, nothing has really been handed over; if they send off a contract without a word, there is trouble. A good employee handles the small things and reports afterwards, and brings the big ones back with the options laid out.

An AI agent needs the same sense. This technology is a specification and a library that sort each decision an agent meets into one it may settle alone and one it must ask about. As the record shows the agent's judgment matching the person's, it widens what is handed over, one kind of decision at a time.

## What it solves

Hand work to an agent and it will meet decisions nobody listed in advance. Ask about all of them and people wear out; hand over all of them and the person loses their say on what matters. This technology answers three questions the same way every time: what may be settled alone, what must be brought back, and how that line moves.

## Three weights

Every decision carries one of three weights.

| Weight | The agent | The person |
|---|---|:---|
| Alone | Decides, acts and reports afterwards | Glances over it |
| Provisional | Writes down the options and acts on its own recommendation | Confirms or corrects it later |
| Ask | Gives grounds and trade-offs for each option and recommends one; does not act | Chooses |

## What it does well

**An approval is not counted as evidence of trust.** When a person approves a question, they have already seen the agent's recommendation. That is a choice, not an independent second judgment, so it is never counted as agreement. The only evidence that widens the range is a recheck made without seeing the agent's answer.

**The agent cannot know what will be looked at again.** The key that draws the decisions to recheck is held by the adopter, never by the agent. The probability and the method are recorded before anyone judges, and anyone holding the key can repeat the draw.

**The same records give the same judgment.** The calculation that sets the weight reads only the records and the settings. It uses no clock, no key and no hidden state, so the same inputs give the same weight and the same reasons. The result carries its reasons and the evidence it read, and a decision without its grounds cannot be written in the record format at all.

**When the agent changes, trust is earned again.** What widens the range is measured agreement, not elapsed time or confidence. An agent whose model, prompt or tools have changed is a new revision, and each kind of decision starts its record of agreement anew.

**No dependencies, and any language.** The reference implementation, a .NET library and the `legate` command, depends on no other package. The records an implementation must accept and the ones it must refuse are published as conformance data, so an implementation in another language can be checked against the same set.

## How it works

What to notice in the figure below is the order. The agent's record is looked at last.

```mermaid Figure 1. The order in which a decision gets its weight. Below the floor the agent asks, however good its record.
flowchart TD
  A([A decision comes up]) --> B[Floor:<br/>a way back,<br/>in commission,<br/>unseen outside?]
  B -- no --> Q([Ask])
  B -- yes --> C[Do recorded criteria<br/>cover it?]
  C -- none, or in conflict --> K([Ask about the criterion])
  C -- yes --> E[Enough agreement<br/>on this kind?]
  E -- yes --> S([Alone])
  E -- not yet --> P([Provisional])
```

A decision covered by a criterion starts out provisional. The right to settle it alone is earned by **blind re-judgment**: some of the decisions settled alone or provisionally are drawn, and a person judges them again without seeing the agent's answer. With the starting settings, a kind of decision may be settled alone once a conservative estimate of agreement over the latest 30 (the Wilson lower bound) is at least 0.85 and at least 20 have been judged since the last disagreement. One disagreement, or one correction of a decision the agent settled alone, narrows it at once and the count starts again.

These numbers are starting points, not answers, and whoever adopts them sets their own. How often rules like this let through an agent that falls short of the bar was measured in the [promotion gate study](/en/research/promotion-gate/), which compared the rule of version 0.1.0 of this library with nine others.

## Three principles

<div class="principles">
<div><b>The floor never moves</b>A decision with no named way back, one outside the commission, or one visible outside it is always asked. Trust widens the range above the floor; it does not lower the floor.</div>
<div><b>Ask about the criterion, not the case</b>When the agent cannot recommend, a criterion is missing or two are in conflict. So it asks "which matters more?" rather than "what should I do this time?", and one answer becomes a rule for the decisions that follow.</div>
<div><b>Counsel, not mere obedience</b>When an instruction conflicts with the person's own criteria, the agent says so, with grounds and a recommendation. The person decides, and the agent asks whether that revises the criterion or is a one-off exception, and records the answer.</div>
</div>

## Where to use it

It is built into products by people who make agents that decide on their own. Its records — decisions, criteria, questions — are JSON and tied to no programming language: .NET code uses the library, and any other language gets the same judgment from the `legate` command, one line of JSON at a time.

It owns only the form of the judgment. What a criterion says is up to the adopter. Collecting the re-judgments that measure agreement, and the screens that show a question, belong to the product; the library reads that record and sets the weight. It is at an early stage; the records specification is draft 0.2.

## Getting started

In a .NET project, add the package.

```
dotnet add package LegateAI
```

To try the command first, clone the repository and run it (.NET 11 SDK). Ask whether a decision that is visible outside clears the floor, and the answer comes back as no, with the reason.

```
git clone https://github.com/iyulab/LegateAI
cd LegateAI
echo '{"op":"floor","floor":{"way_back_named":true,"inside_commission":true,"visible_outside":true}}' | dotnet run --project src/LegateAI.Cli

{"permits_alone":false,"reasons":["visible_outside"]}
```

The record formats and the other commands are in the repository's specification.
