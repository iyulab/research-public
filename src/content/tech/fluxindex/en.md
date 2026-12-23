---
id: fluxindex
lang: en
dek: "It looks for passages close in meaning and passages that share words, and ranks them as one list. Without a model it still finds by words, and when one of the two ways stops, it says so."
approved: 2026-12-23
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/FluxIndex#readme"
  - label: "Search quality, measured"
    url: "https://github.com/iyulab/FluxIndex/blob/main/docs/QUALITY-BENCHMARKS.md"
  - label: "Guide"
    url: "https://github.com/iyulab/FluxIndex/blob/main/docs/GUIDE.md"
related_tech: [document-parsers, lm-supply, eyu]
---

An employee asks, "When do I have to claim my trip costs?" The rule book says, "Travel expenses are settled within seven days of return." The meaning is the same and hardly a word is shared. A search by words misses the sentence.

Then a technician looks for part number "KX-4410". A search by meaning offers several other numbers that look alike, because a number has no meaning. The two questions need different kinds of finding, and in a company both arrive in the same search box.

## What it solves

To have an AI answer from company documents, the relevant passages have to be found and handed over before it is asked. This is called retrieval-augmented generation, or RAG. Hand over the wrong passage and the answer is wrong, however good the model. The quality of an answer is settled first in the finding.

This technology does the finding. It **joins what was found by meaning with what was found by words** into one ranking, and reports how the result came about.

## What it does well

**Searching both ways finds more.** It was measured on four public data sets used in search research. The number is a score (nDCG@10) that comes closer to 1 the nearer the right passages are to the top.

| Data | Questions | Meaning only | Words only | Both |
|:---|---:|---:|---:|---:|
| Korean Wikipedia questions (MIRACL) | 213 | 0.702 | 0.408 | **0.726** |
| Korean business documents (AutoRAG) | 114 | 0.830 | **0.918** | 0.916 |
| Evidence for scientific claims (SciFact, English) | 300 | 0.644 | 0.663 | **0.706** |
| Nutrition and medical questions (NFCorpus, English) | 323 | 0.315 | 0.306 | **0.344** |

The two Korean rows are the ones to look at. On Wikipedia questions meaning is far ahead; on business documents words are. Which will do better is hard to know before opening the data. Searching both ways did as well as the leading side, or better, on both. These were measured in October 2026 with the openly available embedding model bge-m3 and no reranking model. The Wikipedia questions were run against a set of 43,293 passages picked for being easy to confuse. The proportions for mixing the two were chosen on the three sets other than the business documents.

**It knows how to find Korean by words.** A Korean noun changes shape with the particle attached to it, so a search that cuts only at spaces misses most forms of a word. Cutting the text into overlapping pairs of characters instead raised the words-only score on the MIRACL data above from 0.290 to 0.408, with no dictionary to install.

**It works without a model.** Finding by meaning takes an embedding model, which turns text into numbers. With none connected, it is a search by words. It does not fill in placeholder numbers and pretend.

**It does not pass off half a result as a whole one.** If the model server stops, it answers with what was found by words. The result then says which way answered, and which stopped and why. Whether to show a notice or treat it as an error is up to the program using it.

**Search keeps running while the model is changed.** Numbers made by an old embedding model cannot be compared with those of a new one. The arithmetic still works, so wrong results come out quietly. This library records which model an index was built with and keeps the numbers of another from mixing with it. The new index is built beside the one in use, and takes over in one step when every passage has been carried across.

## How it works

The part to look at in the figure is where the two ways meet. A score for meaning and a score for words are in different units and cannot simply be added.

```mermaid Figure 1. One question is searched in two ways, and the scores are put on the same scale before they are joined. If one way stops, the other answers and the result says so.
flowchart TD
  D([Pieces of documents]) --> V[(Index of<br/>meaning)]
  D --> K[(Index of<br/>words)]
  Q([Question]) --> A[Find passages<br/>close in meaning]
  Q --> B[Find passages<br/>sharing words]
  V --> A
  K --> B
  A --> F[Put scores on one<br/>scale and join]
  B --> F
  F --> R([A ranking, and<br/>which way answered])
```

So for each question the best score of each way becomes 1 and the worst 0, and the two are added in set proportions. The proportions depend on the length and language of the question: short English questions lean a little towards words, long ones and all Korean ones towards meaning. If the program sets the proportions, they are used as given.

It is called FluxIndex, a library for .NET programs. The index can live in SQLite, which is a single file, or in PostgreSQL, or in Qdrant, a database made for vectors. Finding the ten nearest of 43,293 Wikipedia passages took 45 milliseconds or less for half of the questions, with the SQLite vector index on a desktop computer.

It does not take text out of files or cut it into pieces. The step before can be done by [technology that keeps a document's structure](/en/technology/document-parsers/), and the model that turns meaning into numbers can be [one that runs on your own computer](/en/technology/lm-supply/). Put the three together and documents can be searched without sending them outside.

## Three principles

<div class="principles">
<div><b>It only finds</b>Reading files and writing answers belong to other parts. Any model can be fitted.</div>
<div><b>It is not wrong in silence</b>Half a result, or a model that does not match, shows up in the result or as an error.</div>
<div><b>It searches only what may be seen</b>Given a scope, such as a department or a set of documents, both ways search inside it alike.</div>
</div>

## Where to use it

It suits an AI that answers from company rules and manuals, a search over maintenance records where part numbers and descriptions of symptoms arrive together, and services where each customer may see different documents. A small program can start with one SQLite file, no model and no server, and add the search by meaning later by connecting a model.

As the text grows, the store has to be chosen. The basic SQLite store compares every passage in turn and suits up to a few thousand pieces. Beyond that, turn on the vector index or move to PostgreSQL or Qdrant. Where the answers lie differs from company to company, so we suggest measuring with a few dozen questions on your own documents before settling the proportions. It is still before 1.0, under the MIT licence.

## Getting started

```
dotnet add package FluxIndex.SDK --version 0.114.0
dotnet add package FluxIndex.Storage.SQLite --version 0.114.0
```

This stores one text and finds it by words, without a model.

```
using FluxIndex.SDK;
using FluxIndex.Storage.SQLite;

await using var context = FluxIndexContext.CreateBuilder()
    .UseSQLite("fluxindex.db")
    .AddSQLiteStorage()
    .Build();

await context.Indexer.IndexDocumentAsync(
    "FluxIndex is a RAG library for .NET", "doc-001");

var results = await context.Retriever.KeywordSearchAsync("RAG library", maxResults: 5);
```

Storing under the same id (`doc-001`) again replaces the earlier text. An example that connects an embedding model and searches by meaning as well is in the README.
