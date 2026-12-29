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

An employee types "how long do I have to claim travel expenses" into the company's search box. The rule book says "Costs of a business trip shall be settled within seven days of return." That is the answer, and the two have next to no words in common. A search that compares words will miss it.

A little later a maintenance engineer types the part number KX-4410 into the same box. The kind of search now in fashion, which looks for passages close in meaning, offers passages about KX-4401 or KX-4110 with much the same score. A part number has no meaning, so a difference of one digit does not stand out. This time comparing the words as they are is the right thing to do.

[FluxIndex](https://github.com/iyulab/FluxIndex) is a .NET library we have published that searches both ways and puts the results in one list. It is used where an AI has to answer from a company's documents, to fetch the passages the answer will rest on. Hand over the wrong passage and the answer will be wrong however good the model is, so the quality of an answer is decided here first.

## You cannot tell which is better without opening the data

We measured it on four public data sets used in research on search. The score is closer to 1 the nearer the right passages are to the top (nDCG@10).

| Data | Questions | By meaning | By words | Both |
|:---|---:|---:|---:|---:|
| Questions on Korean Wikipedia (MIRACL) | 213 | 0.702 | 0.408 | 0.726 |
| Korean business documents (AutoRAG) | 114 | 0.830 | 0.918 | 0.916 |
| Evidence for scientific claims (SciFact, English) | 300 | 0.644 | 0.663 | 0.706 |
| Nutrition and medicine (NFCorpus, English) | 323 | 0.315 | 0.306 | 0.344 |

The two Korean rows are opposites. On Wikipedia, searching by meaning is far ahead, and on business documents searching by words is. It is hard to say which it will be before opening the data. Searching both ways was better than either on three of the sets, and on the business documents it was about level with the better one. The figures were measured in October 2026 with bge-m3, an open embedding model, and the Wikipedia set was a collection of 43,293 passages that are easily confused.

Searching Korean by words needs one more preparation. A noun changes its ending according to its role in the sentence, so "규정" (rule) turns up as "규정에", "규정을" or "규정상", and splitting at spaces will not find it. Instead of using a dictionary of word forms we cut the text into overlapping pairs of characters, and the score for word search on the Wikipedia set went from 0.290 to 0.408.

Version 0.119 then changed how the words of a question are weighted. Ask "what do I do when A-1234 comes up" in Korean, and the common words around the number used to count for more than the number itself. With that corrected, the score on the same set is 0.437.

How good that is can be seen by setting it beside Lucene, the engine under much of today's search software. Both were given the same 43,293 passages and 213 questions. The word search is version 0.120; the change left searching both ways where it was, so that row is the same as in the table above.

| Search | nDCG@10 | Right passages in the top 100 |
|:---|---:|---:|
| FluxIndex by words (pairs of characters) | 0.437 | 85.1% |
| Lucene BM25 (pairs of characters) | 0.415 | 81.3% |
| Lucene BM25 (Korean word analysis) | 0.480 | 91.8% |
| FluxIndex both ways | 0.726 | 97.5% |

With the text cut in the same way, our word search is slightly ahead (by 0.023, 95% interval 0.004 to 0.042). Lucene with its analyser for Korean is better than our word search. Searching both ways is far ahead of either. If you have to search Korean by words alone, without a model, it is worth plugging in a Korean analyser, and FluxIndex has a place for one.

## Adding two scores in different units

Merging the two lists has an awkward side. The search by meaning might give 0.71 and 0.68, and the search by words 12.4 and 3.1. Adding them would be like adding a temperature to a weight.

For each question, FluxIndex rescales each search so that its best score is 1 and its worst is 0, and then adds the two in a set proportion. Short English questions lean a little towards words, and Korean questions and long English ones towards meaning.

This has a weakness. The best result of either search always gets a 1. Even if the search by words found practically nothing and only turned up passages sharing one common word, the first of them still gets full marks. Another widely used method merges by rank alone, and that one throws away whether first and second place were far apart or close. Something is lost either way. So the proportion is not fixed, and the program using the library can change it. The proportions behind the table were set by looking at the three sets other than the business documents, and it is worth setting them again with your own documents and a few dozen questions.

## When one side stops

Searching by meaning needs an embedding model. If the model server goes down, only the results by words remain. That is better than no search, but doing it silently is a problem, because the person searching will conclude that there is no rule about travel expenses. So the result also says which side answered, which side stopped, and why. The program decides whether to show that or treat it as an error.

A less visible failure comes when the model is changed. An embedding turns text into a set of several hundred numbers, and what the numbers mean differs from model to model. Compare numbers from the old model with numbers from the new one, and as long as there are equally many of them the calculation works. There is no error. The wrong passages come out. To prevent this, the index records which model it was made with and refuses to mix in numbers from another. When the model changes, a new index is built beside the old one, and the switch is made in one step once every passage has been moved. Until then the old index goes on answering.

FluxIndex does not take text out of files. [The libraries that keep a document's structure](/en/technology/document-parsers/) can do the step before it, and [the library that runs models on your own computer](/en/technology/lm-supply/) can supply the embeddings. Put together, the three make a search that never sends a document outside.

## Trying it

You can start with word search alone, without an embedding model. The index is a single SQLite file. As the data grow, the store changes.

| Size | Store |
|:---|:---|
| Up to a few thousand passages | Plain SQLite, comparing passages one after another |
| More than that | SQLite with the vector index, PostgreSQL or Qdrant |

With the vector index on SQLite, half of the searches over 43,293 passages finished within 45 milliseconds. Installation and connecting an embedding model are described in the [repository](https://github.com/iyulab/FluxIndex#readme). It is a .NET library and has not reached 1.0.
