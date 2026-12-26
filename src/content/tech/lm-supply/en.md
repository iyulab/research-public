---
id: lm-supply
lang: en
dek: "A .NET library that runs AI models on your own computer, from embeddings and generation to translation, speech and images. It ships no models; the first time one is needed, it fetches the one that fits the machine."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/lm-supply#readme"
  - label: "Model lifecycle"
    url: "https://github.com/iyulab/lm-supply/blob/main/docs/MODEL_LIFECYCLE.md"
  - label: "GPU acceleration"
    url: "https://github.com/iyulab/lm-supply/blob/main/docs/GPU_PROVIDERS.md"
  - label: "Memory requirements"
    url: "https://github.com/iyulab/lm-supply/blob/main/docs/MEMORY_REQUIREMENTS.md"
related_tech: [fluxindex]
approved: 2026-12-20
---

You want a desktop program to find documents similar to the one that is open. Call an AI service on the internet and you can have it in a day. But then the user's documents leave the machine, every use costs money, and it stops wherever there is no connection. Run the model on the user's computer and all three problems are gone.

Then you try it, and there is a good deal to do. A model file is hundreds of megabytes if it is small and tens of gigabytes if it is large, too much for an installer. The user's computer may have a good graphics card or none. And the code that turns text into the numbers a model reads, and the numbers that come out into something usable, is different for each model.

We have built a .NET library that takes care of these preparations, published as [LMSupply](https://github.com/iyulab/lm-supply). What is left for you is two lines.

```
await using var model = await LocalEmbedder.LoadAsync("auto");
float[] embedding = await model.EmbedAsync("Hello, world!");
```

This one is an embedding, which is what a search for similar text uses. More than ten other jobs are called in the same way, among them generating text, translation, reading text in images, detecting objects, turning speech into text and making pictures. Each has its own package, so you add only what you use.

## Fetched on first use

The packages contain no models. The first call downloads one and stores it, and later calls use the stored copy. The place follows the conventions of Hugging Face, the site where models are shared, so a model another program has already fetched is not fetched again.

Downloading several gigabytes behind the user's back would not do, so you can ask beforehand how much it will be. The program can show the size, get the user's consent and then download. With downloading switched off, it makes no network requests at all and runs only on stored models. That is how it is used where the internet is blocked.

## What auto does

Write `"auto"`, and it picks a model to suit the computer. It looks at how much graphics memory and main memory there is and takes the largest model that fits, since larger ones are generally better.

```mermaid Figure 1. A request for a model looks at the machine, picks a model that fits, and downloads only when the store does not have it. Where downloads are switched off, a missing model is not fetched; an error reports it.
flowchart TD
  R([Request a model: a name or auto]) --> H[Look at the machine: graphics memory, main memory]
  H --> P[Pick a model and a way to run it]
  P --> C{Already stored?}
  C -- no --> D[Download and store]
  C -- no, and downloads are off --> E([Error: model not found])
  C -- yes --> L[Open the model]
  D --> L
  L --> I([Inference on your own computer])
```

The size of a model is set by how many weights it has and how many bits are used for each. A model with 7 billion weights takes 14 gigabytes at 16 bits and 3.5 at 4 bits. With fewer bits it fits smaller computers, and its answers get a little rougher. On top of that, a long conversation needs memory of its own to hold what has been said. Choose by file size alone, and there may be no room left the moment someone pastes in a long text.

When the graphics card is too small it is possible to put only part of the model on it, but the traffic between the card and main memory can make that slower than using the processor alone. If the result would not be usable, it moves to the CPU.

## Is it as good as the original?

A model that runs on your own computer is usually a converted or compressed copy. If the convenience costs quality, there is less reason to use it. So we gave the originals the same work and compared.

The embeddings lost nothing. On 213 questions from MIRACL, a public test of Korean search, we measured how near the top the right passages came (nDCG@10). The small model multilingual-e5-small scored 0.704 in the original and 0.704 through LMSupply, and bge-m3 scored 0.798 and 0.800.

With speech a difference did show. This is the share of words wrong on read English speech (LibriSpeech), next to the figures in the Whisper paper.

| Model | In the paper | Measured by us |
|:---|---:|---:|
| Whisper Tiny, 8-bit | 7.6% | 12.5% |
| Whisper Tiny, full precision | 7.6% | 7.3% |
| Whisper Base, 8-bit | 5.0% | 4.8% |
| Whisper Small, 8-bit | 3.4% | 3.1% |

Base and Small matched the paper even at 8 bits, but Tiny, the smallest, got much worse. Its default has therefore been changed to the full-precision files. The speech figures come from a sample of the test set, run on a CPU, so differences after the decimal point should not be given much weight. They were measured on the version that will follow 0.145.0, and the [repository](https://github.com/iyulab/lm-supply/blob/main/benchmark/README.md) explains how to repeat them.

## The price of having it chosen for you

Automatic choice has an uncomfortable side. A large model runs on the developer's computer and a small one on the user's laptop. When the user reports strange answers, the developer cannot see the same problem. Without knowing what was running, it is hard to know where to begin.

So you can ask what was chosen. It tells you the name requested, the file actually opened and whether a smaller one was substituted, and that can be shown on screen or attached to an error report. If you insisted on the graphics card and it cannot be used, it does not quietly switch to the CPU. It fails and says why. That is better than discovering later that everything is ten times slower.

With embeddings in particular, automatic choice can be risky. An embedding turns text into a set of numbers, and different models mean different things by those numbers. An index made on one computer can be used on another only if both use the same model. In that case, write the name of the model and not `"auto"`.

## Can this model go into a product?

What trips people up later than the technology is the licence. Not every public model may be used commercially. Besides, the file you download is often a converted or compressed version of the original, and the description by whoever converted it sometimes omits the original's licence. A condition does not disappear because nobody mentioned it.

For the embedding, reranking, image description and text recognition models registered in LMSupply, the licence has been traced back to the original model, written down, and made readable from code. This has not been done for every category. Most voice models are for non-commercial use, so check before putting one in a product. The same goes for a model you fetch by giving its repository name directly.

## Trying it

On .NET 10 or later, add the package for the feature you want.

```
dotnet add package LMSupply.Embedder
```

This example measures how similar two texts are. The model is downloaded only on the first run.

```
using LMSupply.Embedder;

await using var model = await LocalEmbedder.LoadAsync("auto");

float[][] embeddings = await model.EmbedAsync(new[]
{
    "First document",
    "Second document",
});

float similarity = LocalEmbedder.CosineSimilarity(embeddings[0], embeddings[1]);
```

A small embedding model runs well enough on a CPU, while generating text needs plenty of graphics memory to be useful. Loaded models are also available through the standard AI interfaces of .NET and can be handed to other parts, such as [the search library](/en/technology/fluxindex/).
