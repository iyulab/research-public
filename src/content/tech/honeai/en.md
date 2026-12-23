---
id: honeai
lang: en
dek: "A .NET library that arranges judges from cheap models up to people, lets a tier answer where it has shown it can, and makes every answer say who gave it and why."
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/HoneAI#readme"
  - label: "Charter (what it is and is not)"
    url: "https://github.com/iyulab/HoneAI/blob/main/docs/CHARTER.md"
related_tech: [mloop]
approved: 2026-12-18
---

Picture a new inspector starting at a factory. Nobody hands over the approval stamp on the first day. The newcomer writes down a judgment, and a veteran does the stamping. Once the two are seen to agree, the newcomer takes over the easy parts first. Anything that looks defective still goes to the veteran, and now and then a part the newcomer passed is picked out and looked at again.

This technology brings that arrangement to AI. The newcomer's place is taken by a fast, cheap model or a rule; the veteran's by a language model or a person. Because a cheap tier takes over only as much as it has earned, expensive judgment goes where it is needed.

## What it solves

A small model is cheap and fast, but you cannot tell when it will be wrong. Language models and people are more dependable, but too slow and costly to look at everything. The usual compromise is to trust the model whenever it says it is confident, and models are confident when they are wrong, too.

This technology looks at the record of being right instead of at confidence. And it attaches to each answer who gave it, and on what standing.

## What it does well

**It attaches lightly.** The core package takes no third-party package. It reaches a model server over HTTP, never as an SDK reference, so swapping the server leaves your dependencies as they are. This is before 1.0 and the API may change, but the base contracts that carry an answer and its provenance are additive-only within 0.x, and a test enforces it.

**Waiting for a person is not tied to a process.** A review is stored state, not a wait in memory. One process opens it and a person decides it from another, hours or days later. Each step of retraining, review and replacement is saved as well, so whichever process resumes the run finishes it, after a restart too. Automated tests run the whole loop against a real model server.

**Thin evidence is not promoted, and a decline is rolled back without approval.** When promotion is decided on evidence without a person, the new model and the one in production are scored on the same labels and paired row by row. If the evidence is thin, the gate refuses and production stays. If a promoted model then loses its standing on the record, putting back the model it replaced needs no approval.

**The provenance of every answer is kept as a ledger.** An audit trail is included that appends who answered and why to a line-based file, and never rewrites it. Records written by older versions still read in the current format, and a line cut short mid-write is skipped.

## How it works

What to notice in the figure below is the two reasons an answer goes up: the tier has not earned the right yet, or the answer is one that must not be missed. A tier that gives such an answer never settles it, however much trust it has earned; it hands the case to the tier above.

```mermaid Figure 1. A decision starts at the cheap tier and climbs only as far as it has to. Wherever it ends, the answer carries its source.
flowchart TD
  A([A case arrives]) --> M[Cheap tier<br/>model, rule]
  M -- earned --> R([Answer + source])
  M -- not earned,<br/>must not miss --> T[Costly tier<br/>language model]
  T -- earned --> R
  T -- not earned,<br/>must not miss --> H[Top tier<br/>person]
  H --> R
```

The right to answer is earned **for each kind of work**, not for the model as a whole. The same model may be answering for line A while it is still being watched on line B. There are three states.

| State | What the cheap tier does |
|---|---|
| Shadow | Writes its answer down; a tier above decides |
| Active | Answers for that kind of work and is rechecked often |
| Stable | Goes on answering and is rechecked as much as the promised quality requires |

The first evidence comes from the shadow state, where the answers written down are compared with what the tier above decided. After that, **blind rechecks** keep watch. Some of the decisions a cheap tier settled are drawn, and a tier above judges them again without knowing the first answer. The probability of being drawn is recorded before the upper tier answers, so a sample is enough to work out, without bias, how often the whole is right. That probability never reaches zero, so even the first mistake in a quiet corner can come to light.

Answers confirmed from above become the cheap tier's next training material. For a model built with [the tool that turns one table into a predictive model](/en/technology/mloop/), this continues through retraining, review and replacement.

## Three principles

<div class="principles">
<div><b>No answer without a source</b>Every answer carries which tier gave it, in what state and under which policy. Leave that out and the program does not compile.</div>
<div><b>Narrowing is automatic, widening takes evidence</b>When quality is seen to slip, the work is taken back at once. Handing it over again happens at the end of a set period, on the evidence, and by default waits for a person's approval.</div>
<div><b>Nobody is the truth itself</b>The people and language models at the top are measured too, with questions whose answers are known mixed in. A person's record is kept under an anonymous key and is meant only for calibrating the system.</div>
</div>

## Where to use it

It is aimed at work that repeats similar judgments many times with a few cases that must not be missed: quality inspection, log triage, predictive maintenance. Which answers must not be missed, and how often a tier has to be right before it is trusted, are set by whoever adopts it.

It does not train models or supply language models. It lines up the models, rules, language models and people you already have.

## Getting started

Add the package to a console project on .NET 10 or later.

```
dotnet add package HoneAI.Core
```

This is the smallest ladder: one rule and one person.

```
using HoneAI;
using HoneAI.Routing;

var rule = Judge.From<string, string>(
    new Tier { Id = "rule", Kind = JudgeKind.System1, Version = "1", CostRank = 1 },
    (text, _, _) => ValueTask.FromResult(JudgeVerdict<string>.Answer(
        text.Contains("crack") ? "defect" : "normal")));

var person = Judge.From<string, string>(
    new Tier { Id = "person", Kind = JudgeKind.Human, Version = "1", CostRank = 2 },
    (text, _, _) =>
    {
        Console.Write($"{text} — normal / defect? ");
        return ValueTask.FromResult(JudgeVerdict<string>.Answer(Console.ReadLine()!));
    });

var router = new TieredRouter<string, string>(
    [rule, person],
    SettlementPolicy.Categorical(settleable: ["normal"], mustCatch: ["defect"]),
    SliceKey.From<string>("v1", _ => "line-a"),
    decisionIdOf: text => text,
    snapshot: () => null);

var decision = await router.DecideAsync("smooth surface");
foreach (var step in decision.Steps)
    Console.WriteLine($"{step.Tier.Id}: {step.Verdict.Value} ({step.Outcome})");
Console.WriteLine($"{decision.Prediction.Value} by {decision.Prediction.Provenance.TierId}");
```

When you run it, the rule has already answered "normal" and you are asked all the same, because nothing has been trusted yet (`snapshot: () => null`). The rule's answer is recorded as a shadow and becomes evidence for trusting it later. How trust is granted and withdrawn is described in the repository. The library is still before 1.0, so a new version may require changes to your code.
