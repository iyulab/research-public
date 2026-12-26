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
  - label: "Compared with a confidence threshold"
    url: "https://github.com/iyulab/HoneAI/blob/main/docs/confidence-threshold.md"
related_tech: [mloop]
approved: 2026-12-18
---

Tens of thousands of parts pass an inspection station every day. Most are fine, and now and then one has a crack. A small model on a camera can sort them quickly and cheaply, but there is no telling when it will be wrong. A large language model or an experienced inspector is more reliable, and cannot be given tens of thousands of parts.

A common compromise is to trust the small model when it is confident and pass on the rest. But models are confident when they are wrong, too. Shown a kind of crack it has never seen, one will say with assurance that the part is fine.

[HoneAI](https://github.com/iyulab/HoneAI), which we have published, goes by how often the model has actually been right, and not by how sure it says it is. It is a .NET library that lines up a cheap model or rule first, a language model behind it and a person at the end, and hands work to the front only as far as the front has been shown to be reliable.

## Handing over a little at a time

At first the model in front is given nothing to decide. It produces answers, but they are only written down, and the tier behind it decides. How often the two agree, once enough has accumulated, is the evidence for handing work over.

Work is handed over by kind. The same model may be in charge of parts from line A while line B is still being watched. Within line A it may be allowed to settle "good" by itself while every "faulty" still goes to the back. Which answers must never be missed is for the user of the library to say.

```mermaid Figure 1. A decision starts at the cheap tier and climbs only as far as it has to. Wherever it ends, the answer carries its source.
flowchart TD
  A([A case arrives]) --> M[Cheap tier<br/>model, rule]
  M -- earned --> R([Answer + source])
  M -- not earned,<br/>must not miss --> T[Costly tier<br/>language model]
  T -- earned --> R
  T -- not earned,<br/>must not miss --> H[Top tier<br/>person]
  H --> R
```

If its record gets worse, the work is taken back at once, and no permission is needed for that. Giving it back again happens after a set period on the strength of evidence, and by default waits for a person's approval. Every answer says who gave it and in what standing. Leave that out, and the program does not compile.

A person's review may take hours or days. The waiting is therefore stored and not kept in memory. If the program is restarted or another computer takes over, the review is still there.

## Who points out mistakes after the work is handed over?

Before the handover it is easy to keep score, because the back looks at everything again. Afterwards nobody looks again at a part the front has passed as good. If it was wrong, there is no way to know. The point of handing over was to save effort, so checking everything makes it pointless, and checking nothing lets things get worse unseen.

So a share of what the front has settled is drawn at random, and the back judges it again without being told the earlier answer. Someone who has been told tends to go along with it.

The share need not be the same everywhere. It makes sense to look often at a kind of work that has just been handed over and seldom at one that has long gone well. The trouble is that the accuracy in such a sample is not the accuracy overall, because the kinds drawn more often fill more of it. To correct for this you have to know how likely each case was to be drawn. A case from a kind where one in ten is drawn stands for ten, and one from a kind where every second is drawn stands for two. Add them up with those weights, and you have a fair estimate of the whole.

Two conditions have to be met. The probability has to be written down before the result is seen, since otherwise a wrong case could be passed off as one that was going to be checked anyway. And it must never be zero. If some kind of work is never looked at, no arithmetic will tell you its accuracy. HoneAI is built to keep to both.

Fair does not mean precise. The more rarely you draw, the more each case weighs, and a single mistake that happens to be drawn can swing the estimate a long way. Where one in a thousand is drawn, one mistake goes into the sum as a thousand. What was saved on checking comes back as uncertainty. How far to cut it depends on how sure you need to be when you say that the promised quality is being kept.

## The person at the end is wrong sometimes, too

All of this takes the answers from the back as correct. In reality an experienced inspector misses things when tired, and language models make mistakes. Teach the front with a wrong answer from the back, and it learns something wrong.

There is no complete solution. HoneAI mixes in questions whose answers are already known and measures the people and models at the end as well. Knowing how much the yardstick wavers tells you how far to believe the scores it gives. Records about people are kept anonymous and are meant only for adjusting the system. If they came to be used for judging inspectors, people would start avoiding answers so as not to be wrong, and there would be nothing left worth measuring.

Answers confirmed at the back become the next training data for the front. If the model was made with [the tool that builds prediction models from tables](/en/technology/mloop/), this continues through retraining, comparison and replacement. If the new model loses its standing, the previous one returns without waiting for approval.

## Compared with a confidence threshold

We compared it with the common compromise described at the start, trusting the model only when its confidence is above a threshold. The threshold was given its due: a sample was rechecked, and it was set again every four weeks. The data are public records of volunteers sorting galaxies by shape ([Galaxy Zoo DECaLS](https://doi.org/10.5281/zenodo.4573248), CC BY 4.0). There was one rather weak model and people behind it, and the promise was to agree with people at least 75% of the time.

| | HoneAI | Rechecked threshold |
|:---|---:|---:|
| Decisions a person answered | 84.4% | 72.9% |
| Settled answers in a kind of work more than 2 points below the promise | 0.1% | 20.9% |

By the rule we fixed before measuring, HoneAI came out behind, because it asked people more often for the same promise. What differs is how the promise is kept. A threshold keeps it on average, so a kind of work at 80% covers for one at 72%. HoneAI keeps it for each kind.

If a mistake costs the same wherever it happens and the aim is to ask people less, use a threshold and recheck it regularly. If a drop on one production line or one type of defect must not hide behind the average, HoneAI fits. This is the result of one dataset, one model and two tiers. Results under other conditions, and how to run it again, are in the [comparison document](https://github.com/iyulab/HoneAI/blob/main/docs/confidence-threshold.md).

## Trying it

It needs .NET 10 or later. The core package depends on no other packages.

```
dotnet add package HoneAI.Core
```

The smallest example has one rule and one person.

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

Run it, and it asks the person even though the rule has already answered "normal". No standing has been given yet. The rule's answer is recorded and will count as evidence later. The library has not reached 1.0, and a new version may require changes to your code.
