---
id: eyu
lang: en
dek: "It recognizes the same person and the same thing in records written differently in different places, and proposes how they are related. Every proposal comes with the records it rests on, and one that cannot name its records cannot be made."
approved: 2026-12-23
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/Eyu#readme"
  - label: "What was measured, and its scope"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/status.md"
  - label: "Record linkage benchmark"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/linkage-benchmark.md"
  - label: "Design philosophy"
    url: "https://github.com/iyulab/Eyu/blob/main/docs/philosophy.md"
related_tech: [formology, formbase, fluxindex, legateai]
---

The staff list has "Kim Minji". The mailing list has "Minji Kim". The reviewer field of a work order says "M. Kim". A person looks at the three records and soon sees one person. To a computer they are three lines of different text.

Before anyone can ask an AI about the company's work, those three lines have to be joined. Answering "which jobs did Minji Kim review?" takes knowing who is who and what is connected to what. This technology gives that sorting to a language model, and makes the model attach its grounds to everything it says.

## What it solves

Language models are good at drawing things and relations out of records. The trouble is that they are wrong in a plausible way. A relation that does not exist, or two people of the same name merged into one, looks just as confident as a right answer. Once such a relation is in, every answer built on it is wrong too.

So the model's answer is taken **as a proposal, not as a conclusion**. A proposal says which records it was drawn from, and a person can open those records and check. A claim without grounds has no place in the form of the answer.

## What it does well

**If the model invents its grounds, the whole answer is sent back.** An answer that cites even one record it was never given is refused entirely, because if one was invented the others cannot be trusted either. Measured with a real model on records from two fields and on Korean company profiles, every record cited was one that had been handed over. This check sees that the grounds exist. Whether they say what the claim says is for a person to judge.

**It tells you what it left out.** A proposal with a missing name, or one that contradicts a rule already set, is left out, and what was left out and why comes back as a list. Nothing disappears silently.

**It can recognize the same person without a model.** It counts how rarely fields such as name, phone number and city agree by chance, and works out whether two records are the same. On Febrl, public data made of synthetic person records, the accuracy of grouping records of the same person (B-cubed F1) was 0.99–1.00. It stayed above 0.99 with ID numbers and birth dates left out. Only the pairs that counting cannot settle go to a model or a person.

**It reads which kinds belong under which.** It finds relations such as "a hydraulic press is a kind of press" in text and proposes them. On the 1,799 samples of the LLMs4OL 2026 test set, a public task, precision was 0.92 and recall 0.79. That was measured with an openly available model you can host yourself (qwen3.8-27b), with no examples or instructions tuned to the task.

**What people have decided always wins.** The model cannot change kinds and relations that are already declared. It fills only the places nobody has decided.

## How it works

The part to look at in the figure is the check in the middle. The model's answer has to pass it to become a proposal, and proposals are then sorted by how confident they are.

```mermaid Figure 1. Records are first compared by counting, and what that cannot settle is put to the model. The model's answer becomes a proposal only after its grounds are checked.
flowchart TD
  R([Records from<br/>many places]) --> L[Count agreeing fields:<br/>the same thing or not]
  D([Kinds and relations<br/>already decided]) --> M
  L --> M[A language model names<br/>things and relations]
  M --> C{Do the cited<br/>records exist?}
  C -- no --> X[Refuse the whole answer]
  C -- yes --> P[Proposals with grounds]
  P --> S[Sort by confidence]
  S --> A([Apply · human review · draft])
```

It is called Eyu, from the Korean word for "reason": it writes down why the data is shaped the way it is. It is a library for .NET programs, and its code is public.

The caller hands the records over. The library does not reach into other systems to fetch them, does not store the results, and never applies a proposal itself. How much confidence is enough to apply one, and how much calls for a person, is set by whoever uses it. The confidence a model gives itself is not to be trusted as it stands, so there is no default; you set it against your own records.

Things found earlier can be handed back on the next call, and new records are then checked against them first. Results can be exported as OWL, the web standard for writing down knowledge, with grounds and confidence included.

## Three principles

<div class="principles">
<div><b>Nothing without grounds</b>Every claim points to records that were handed over. If it cannot, it does not become a claim.</div>
<div><b>What is decided comes first</b>Kinds and relations that people declared stay as they are. Only the empty places are proposed.</div>
<div><b>It proposes and does not apply</b>Whether to accept is up to the program using it, and to people.</div>
</div>

## Where to use it

It suits joining customer, employee or equipment records scattered over several systems, and drawing the things and relations of a business out of documents and tables as a first draft of the knowledge an AI will consult. Asking whether a newcomer is already registered works without a model. A connection for reading [records that were stored first](/en/technology/formbase/) is provided too. How people can work out beforehand what things a business deals with is the subject of [system design that keeps the context of the work](/en/technology/formology/).

We are also building the layer that hands an AI only facts with their sources, out of knowledge arranged this way. It is designed to say where it stopped when it cannot find an answer, and its [code is public](https://github.com/iyulab/saem) under the name saem. It is an early implementation: it has run only on made-up data, and there is no release to install.

Some limits are worth knowing. The same records asked about twice can get different answers, so proposals are meant to be reviewed. Data worded in many ways, such as product names or long text, is hard to settle by counting, and most of it goes to the model. On a public task of drawing declared relations out of sentences, it scored above the baseline for movies (0.35 against 0.28) and below it for sport (0.22 against 0.50). There is no accuracy figure yet, scored by people, on real business records. It is still before 1.0, under the MIT licence.

## Getting started

```
dotnet add package Eyu.Core --version 0.25.2
```

This asks, without a model, whether one new record belongs to someone already known.

```
using Eyu.Core.Linkage;
using Eyu.Core.Records;

RawRecord[] population =
[
    new("c-1", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-1234-5678", ["city"] = "Seoul" }),
    new("c-2", new Dictionary<string, string?> { ["name"] = "Lee Junho", ["phone"] = "010-2222-3333", ["city"] = "Busan" }),
    new("c-3", new Dictionary<string, string?> { ["name"] = "Park Seoyeon", ["phone"] = "010-4444-5555", ["city"] = "Seoul" }),
    new("c-4", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-9876-5432", ["city"] = "Daegu" }),
];
KnownEntity[] known = [.. population.Select(r => new KnownEntity(r.Id, r.Fields["name"]!, "Customer", [r]))];

var nonMatch = LinkagePipeline.EstimateNonMatchAgreement(population);
var parameters = FieldLinkageParameters.FromNonMatchAgreement(nonMatch, matchAgreement: 0.92, matchPrior: 0.001);

RawRecord incoming = new("new-1", new Dictionary<string, string?> { ["name"] = "Kim Minji", ["phone"] = "010-1234-5678", ["city"] = "Seoul" });
var analysis = LinkagePipeline.Analyze([incoming], known, parameters);

foreach (var c in analysis.KnownCandidates.OrderByDescending(c => c.LogLikelihoodRatio))
    Console.WriteLine($"{c.RecordId} ~ {c.KnownEntityKey}: {c.Classification}");
```

`c-1`, with the same name, phone number and city, comes out as the same person (`Match`). `c-3`, which shares only the city, and `c-4`, which shares only the name, remain as pairs for a person to look at (`GrayZone`), and `c-2`, which shares nothing, is left out. An example with a model that also proposes relations is in the README.
