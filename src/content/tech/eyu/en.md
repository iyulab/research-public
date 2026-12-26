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

The staff directory has "김민지". The mailing list has "Minji Kim". The reviewer field of a work order says "Kim Minji". A person who sees the three takes them for one and the same. To a computer they are three different strings.

Before you can ask an AI to find every job Kim Minji reviewed, the three have to be connected. Sorting out who is who and what is linked to what is something language models do rather well. But when they are wrong they are plausibly wrong. They invent a relationship, or merge two people who share a name, in the same confident tone as ever. Once a false link is in, every answer built on it is false.

[Eyu](https://github.com/iyulab/Eyu) is a .NET library we have published to help with this work. The name is the Korean word for "reason". Whatever the model says, it has to name the records it is relying on, and a statement that cannot name any is not accepted.

## Counting before asking the model

Most of the work of recognizing the same person can be done without a model, by comparing the fields of two records and counting what matches. What matches makes a difference. That both say "Seoul" is poor evidence, because many people live in Seoul. The same telephone number is another matter, since two different people hardly ever share one by chance.

Put as arithmetic, the weight of the evidence is the probability that a field matches when the two are the same person, divided by the probability that it matches by accident when they are not. Work this out for every field, combine the results, and a single number says how likely it is that two records belong to one person. The method has been used to link census and medical records since the 1960s.

On Febrl, a public data set of invented people, grouping records of the same person this way reached an accuracy (B-cubed F1) between 0.99 and 1.00. Without identity numbers and dates of birth it was still above 0.99. Counting is not enough where everyone describes the same thing differently, as with product names or long descriptions. Only pairs like those are passed on to a model or a person.

Setting it beside other tools shows more clearly where it stands. The field has public benchmarks made of record pairs with the right answers attached, and papers report how matching models score after training on those answers. Here are the F1 scores next to [Ditto](https://arxiv.org/abs/2004.00584), one of the best known. Eyu was not shown a single answer.

| Data set | Eyu (no training) | Ditto (trained on answers) |
|:---|---:|---:|
| Restaurants (Fodors-Zagats) | 1.00 | 1.00 |
| Bibliographic records (DBLP-ACM) | 0.95 | 0.99 |
| Electronics (Abt-Buy) | 0.63 | 0.89 |
| Retail products (Walmart-Amazon) | 0.61 | 0.87 |
| Software products (Amazon-Google) | 0.57 | 0.76 |

The first two rows are counting alone, with fields compared by how alike they are spelled. The last three also use an open model (qwen4-35b-a3b). Where records are tidy, as with names and addresses, the result comes close to a trained model without anyone preparing answers to train on. For matching product titles the trained model is well ahead, and if you have the answers to train one, it is the better choice.

## The gate for the model's answers

The model is given the records with numbers attached. Every time it says that these two are the same person, or that this person reviewed that job, it has to write down the numbers of the records it relied on. If the answer contains even one number that was never handed over, the whole answer is sent back. If one source was made up, the rest cannot be trusted either.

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

An answer that gets through is still a proposal and not a conclusion. How certain it must be to be applied directly, and when a person should look, is up to the program using it. There is no default threshold for the confidence a model assigns to itself, because whether a model's 90% really is 90% cannot be known until it has been checked against your own data. What people have already decided, the model cannot change, and proposals that were dropped come back in a list with the reasons.

It can also read off which kinds of things fall under which, such as "a hydraulic press is a kind of press". On the 1,799 test items of LLMs4OL 2026, a public task, its precision was 0.92 and its recall 0.79. That was with an open model you can host yourself (qwen3.8-27b) and no examples tailored to the task.

## Having a source and having the right source

What the gate checks is that the records named as evidence exist. It does not check that they support the claim. The model may point to work order 17 and say that Kim Minji approved it, and when you open number 17 it says "reviewed". A machine can catch an invented number. A mismatch like this shows only to someone who reads for meaning. A second model could be asked to check, but it can make the same kind of mistake. For now, what we have done is make it easy for a person to open the record.

Extracting set relationships from sentences is still uneven. On a public task it scored above the baseline for films (0.35 against 0.28) and far below it for sports (0.22 against 0.50). There is no figure yet for accuracy on real business records marked by people. Ask twice about the same records and the answer may differ. So it is meant for making a first draft of what is known, on the understanding that people turn the draft into knowledge.

We are also building the other side, which hands this knowledge to an AI. It passes on only facts that carry a source, and when it finds no answer it says where it got stuck. The code is public under the name [saem](https://github.com/iyulab/saem). It is an early implementation and has only been run on made-up data.

## Trying it

```
dotnet add package Eyu.Core --version 0.25.2
```

This example asks, without a model, whether a new record belongs to someone already known.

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

`c-1`, with the same name, telephone number and city, comes out as the same person. `c-4`, which shares only the name, and `c-3`, which shares only the city, are left as pairs for a person to look at. `c-2` has nothing in common and drops out. The README has an example with a model attached. The library has not reached 1.0.
