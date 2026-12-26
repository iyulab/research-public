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

A fault report usually has a field for the team that should handle it. If the summary mentions the VPN, that is nearly always the network team, and whoever takes the report fills the field in without thinking. Thousands of past reports give the same answer, so it seems a computer could do it.

Two things get in the way. Teams come and go and there are hundreds of fault codes, so the possible answers cannot all be listed beforehand. More seriously, you have to start using it without knowing how often it will be right. Nine times in ten is useful. Six in ten is worse than nothing.

We have built a library for this and published it as [Gil](https://github.com/iyulab/gil). It needs no trained model and finds its answers in the records people have already settled. When it is unsure it does not answer, and when it does answer it says how often it expects to be right.

## Sitting a mock exam on past records

To fill a field, it first looks for answers that were settled together with the same value in another field. If reports about the VPN kept going to the network team, that is evidence. If there is no such pair, it finds the old reports whose text is most like this one and follows the majority.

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

Either way the evidence has to clear a threshold before it counts as an answer. Nobody sets that threshold by feel. You state the accuracy you want, say 0.9, and the program works through the stored records again from the beginning, in the order they were settled. For the thousandth record it sees only the 999 before it. By the end it knows where the threshold would have had to be for nine answers in ten to be right. No separate test data is needed, and as records accumulate the exam is taken again.

The promise is set a little below the exam result. With only a few questions one can do well by luck, so the library uses the lower end of a statistical interval.

We compared it with another method on public records of biological samples. We reimplemented an existing recommender for filling in sample descriptions, the association rules of CEDAR, from its public source, and gave both the same information for 11,347 questions. With a target of 0.9, the existing method answered 160 and got 82.5% right. Ours answered 1,065 and got 95.6% right. Another of our own configurations did not reach 0.9.

We also compared it with stronger opponents, gradient boosting and random forests. When every method has its threshold picked by the same replay, ours answered about 1.5 times as many questions as the best of the others, at targets of 0.8, 0.9 and 0.95 alike. How the threshold is picked mattered even more. Picked in the usual way, on a slice of the data set aside, it broke the promised accuracy in 7 cases of 18. Picked by replaying the records in order, it did so in none of the same 18. The caution has a price in answers given: at the loose target of 0.8, a simple method with its threshold picked on a slice answered more.

All of this is one data set, measured with version 0.18.0. The [benchmark](https://github.com/iyulab/gil/tree/main/benchmarks/biosample) explains how to run it again.

## It must not learn from its own answers

Use such a program for long and the records will contain values it filled in itself. If those are taken as evidence, something odd happens. One wrong value supports the next answer, the same answer multiplies, and the program grows more and more sure of something false. It has not been proved right. It has only heard itself repeat it.

So values nobody confirmed are stored but never used as evidence. That part is easy. The next part is not. If the program fills in what it is sure of and passes only the doubtful cases to people, the records people settle are all difficult ones. Judged on those, the program looks worse than it is, and nobody knows whether it is really right on the easy ones it filled in by itself.

To deal with this, a share of the values it filled in is drawn at random and decided again by a person, who is not shown the value already there. The chance of being drawn is fixed and recorded beforehand. If one in twenty is drawn, each one drawn counts for twenty, which gives a fair estimate of the rest that nobody looked at. Opinion polls do the same when they give more weight to groups that were sampled lightly.

One thing it cannot prevent. The promise comes from past records, so it breaks when the world changes. The worst case is when classification codes are renumbered. In our measurements on public data, a promised accuracy of 0.94 [fell to 0.44 just after the change](/en/research/code-list-revision/). For that reason the promise made at the time is stored with every answer, to be counted against how often the answers turned out right. That does not stop a promise from breaking, but it leaves the break on record as a number.

It is no use for fields that past records cannot settle, such as names or free text. Whether it suits your own records can be found out by running the mock exam first.

## Trying it

Add the package `Gil` to a .NET project, or `iyulab-gil` in Python. The core is written in Rust and is inside the package.

```
dotnet add package Gil
```

This example fills in the team from three settled records. It answers "network" for the VPN and gives no answer for a printer, which it has never seen.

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

The threshold is written by hand here. The repository explains how to have it chosen from records. The library is at an early stage, and a new version may require changes to your code.
