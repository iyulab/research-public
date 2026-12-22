---
id: gil
lang: en
dek: "A library that replays the records people have already settled, in order, to decide how far a suggested value for a form field can be trusted, and then counts whether that promise was kept."
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/gil#readme"
  - label: "The settled-record format"
    url: "https://github.com/iyulab/gil/blob/main/docs/settled-records.md"
  - label: Changelog
    url: "https://github.com/iyulab/gil/blob/main/CHANGELOG.md"
related_tech: [lowline]
approved: 2026-12-19
---

A clerk who has sat at a service desk for years fills in the "responsible team" box almost without looking. They have handled hundreds of cases like it. When a case of a kind they have never seen arrives, the same clerk leaves the box empty and asks someone senior. What makes a clerk good is less how much they know than how well they tell what they know from what they do not.

This technology brings that sense to software. It suggests a value for an empty field from the records people have settled so far, and it stays silent where the evidence is thin. Then it counts, on the records that follow, whether its promise of "this will be right about this often" was kept.

## What it solves

Some forms are filled in again and again: support tickets, service requests, maintenance reports. Some fields a person types, and others are mostly decided by what was typed. If the summary mentions a VPN, the team is usually the network team.

Filling such a field automatically is hard for two reasons. The choices cannot all be written down in advance: teams come and go, and a fault code has several hundred values. And you need to know how often an automatic value will be right before you rely on it.

This technology handles both from the saved settled records alone, with no separately trained model. Values come from the records, so no list has to be fixed beforehand. How often they will be right is measured by replaying those records.

## What it does well

**It answered more at the same target.** The repository holds a [benchmark](https://github.com/iyulab/gil/tree/main/benchmarks/biosample) on public biological sample records (human samples of NCBI BioSample) that compares it, on the same information, with the association-rule value recommender of the CEDAR metadata workbench, re-implemented from its published source. Over 11,347 test lookups at a precision target of 0.9, the recommender answered 160 with 82.5% right, and the arm of this technology that narrows the fields keying each value answered 1,065 with 95.6% right. At a target of 0.8 the recommender answered 489 with 80.8% right, holding the target, and this technology's arm answered 1,344 with 93.2% right. The figures were measured with `iyulab-gil` 0.8.0 on one download of the data, dated 2026-09-27, and another of its arms fell short of the 0.9 target. The commands to run it again and its limits are published with it.

**It promises low.** How often a trusted answer will be right is not promised at the precision measured on recent records. It is lowered to the bottom of a statistical interval, to be read as a floor, not a forecast. The documentation also says first that none of its numbers is a guarantee about the records to come.

**It does not learn from values it filled itself.** A value filled without a person settling it stays in the record, but memory does not learn it. Otherwise an answer would come back as evidence for itself. For an application that fills values on its own there is a check: decisions are drawn at random with a probability fixed beforehand, a person settles them again without seeing the filled value, and the probability enters the count so the promise does not tilt.

**When it cannot answer the value, it can still answer the class.** Where the leading characters of a value name its class, as with the chapter of a fault code or the class of a classification symbol, a value that cannot be answered can still be given its class. Which fields decide a value is not guessed by a person either. It is chosen by replaying the records.

**No model, no server, one package.** The decision core is written in Rust, and .NET and Python use the same core. The .NET package carries the native library for eight runtimes and needs no other package. The text normalization rules are documented, so another implementation can be checked to give the same result, byte for byte, on the same input.

## How it works

In the figure below, watch where an answer splits into "trusted answer" and "a person decides". Each layer of evidence has a threshold, and only an answer above it is trusted.

```mermaid Figure 1. An empty field passes through the layers of evidence in turn. If no layer clears its threshold, a person decides, and that decision becomes the next memory.
flowchart TD
  A([Empty field of a new record]) --> K[Values settled together]
  K -- above threshold --> R([Trusted answer + evidence])
  K -- below --> S[Similar settled records]
  S -- above threshold --> R
  S -- below --> H[A person decides]
  H --> M[(Settled records)]
  R --> M
```

There are two layers of evidence.

| Layer | What it looks at |
|---|---|
| Values settled together | A value that was settled alongside the same value of another field, weighted toward the more recent |
| Similar settled records | A vote among the settled records most like the one being filled, compared by their characters with no model |

Where neither layer has evidence, an outside judge can be asked. An embedding model, a classifier or a rule engine plugs into that place (this part is still experimental).

Nobody sets the thresholds by feel. You state the precision you want, and the program **replays the saved records in the order they were settled**. For each record it asks whether this threshold would have answered then, and whether the answer would have been right, and it chooses for each layer the threshold that holds the target. A chosen threshold carries a promise: a figure for how often a trusted answer will be right.

As records accumulate, the right thresholds move. The program says when the settled records have grown or shrunk enough that a choice no longer stands, and the application has it choose again. The value shown and its promise are kept on the record, so the promised precision and the share that turned out right can be read side by side.

## Three principles

<div class="principles">
<div><b>Not answering is an answer</b>A field left empty is not a failure. It records that what has been settled does not yet decide that field, so a person keeps deciding it. A value that falls short of the threshold can still be offered as an untrusted guess.</div>
<div><b>A promise is counted</b>A promise is a figure from the records that were replayed, not a guarantee about the records to come. So each answer keeps the promise it was made under, and the share that was right on the records that follow is counted beside it.</div>
<div><b>It learns only what people settled</b>A value a person accepted or corrected becomes the next memory. A value the application filled in with no person is kept on the record, but memory learns nothing from it.</div>
</div>

## Where to use it

It suits a form that is filled in repeatedly and that keeps the value a person finally settled. A category decided by one piece of text, such as the team a message goes to or the intent of an utterance, has the same shape.

Where it does not fit is just as clear. It cannot fill a field whose value nothing recorded decides (a new name, a free-text note). On a form nobody settles, memory stays empty. Choosing between models is a router's job.

Where a precision promise can break has been measured on public data. The measurement of what happens when a classification's codes are renumbered is in [When a code list is revised, a stated precision stops holding](/en/research/code-list-revision/). Measure on your own saved records before relying on it.

## Getting started

Add the package to a .NET console project. The core is written in Rust and ships inside the package, and no other package is needed. From Python, `iyulab-gil` gives the same core.

```
dotnet add package Gil
```

The smallest example: filling a "team" field from three settled records.

```
using Gil;

using var schema = new Schema("ticket",
[
    new AttributeDefinition("component", AttributeRole.Observed),
    new AttributeDefinition("team", AttributeRole.Decided) { KeyThreshold = 0.6 },
]);

// What people settled so far: one line per settlement, oldest first.
var lines = string.Join('\n',
    """{"id":"t1","settled_at":"2026-01-05T09:00:00Z","values":{"component":"vpn","team":"network"},"settlements":{"team":"Enter"}}""",
    """{"id":"t2","settled_at":"2026-01-06T09:00:00Z","values":{"component":"vpn","team":"network"},"settlements":{"team":"Enter"}}""",
    """{"id":"t3","settled_at":"2026-01-07T09:00:00Z","values":{"component":"invoice","team":"billing"},"settlements":{"team":"Enter"}}""");

using var decider = new Decider();
using var saved = SettledRecords.FromJsonLines(lines);
decider.Put(schema, saved);

foreach (var component in new[] { "vpn", "printer" })
{
    using var ticket = OpenRecord.Open(schema, "new-" + component, DateTimeOffset.UtcNow);
    var team = ticket.Observe(decider, "component", component).Single(a => a.Attribute == "team");
    Console.WriteLine(team.Answered
        ? $"{component}: {team.Candidates[0].Value} (from {team.Source})"
        : $"{component}: no answer — a person decides");
}
```

Run it and `vpn` is answered with `network`, while `printer`, which it has never seen, gets no answer. The threshold here was written by hand. Choosing thresholds by replay once records have accumulated is covered in the repository's guide. The library is at an early stage, so a new version may require code changes; the changelog lists each change and what to do about it.
