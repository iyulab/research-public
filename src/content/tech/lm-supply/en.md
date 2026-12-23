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

The easiest way to put an AI feature into a program is to call a service outside. Then documents and conversations leave the company, a bill grows with use, and the feature stops when the connection does. Running the model on your own computer removes all three. It brings other work instead: which model to fetch, whether this machine's graphics card can run it, where to keep a file of several gigabytes.

This technology is a .NET library that takes that work over. The program only says "give me an embedding model"; fetching, storing, choosing and running are the library's job.

## What it solves

Running a model yourself takes more preparation than inference code. A tokenizer has to be loaded, an inference session created, the input turned into numbers and the output shaped back. Before that comes distribution. Shipping a model inside the program makes the installer several gigabytes, and every user's machine is different: some have a graphics card and some do not.

The library reduces that preparation to one line.

```
await using var model = await LocalEmbedder.LoadAsync("auto");
float[] embedding = await model.EmbedAsync("Hello, world!");
```

More than ten kinds of task are handled in the same shape. Each has its own package, so a program takes only what it uses.

| Group | Tasks |
|:---|:---|
| Text | Embeddings, reranking of search results, generation and chat, translation, decisions among given choices |
| Images | Captioning, text recognition (OCR), object detection, segmentation, image generation from text |
| Audio | Speech to text, text to speech |

## What it does well

**The program ships no models.** The packages you distribute contain no model at all. Models, tokenizers and runtime components are downloaded only when first requested, kept, and reused from then on. The store is shared with other programs on the same machine, so a model is downloaded once.

**It picks the model that fits the machine.** Say `"auto"` and it looks at the machine's graphics memory and main memory and picks the largest model that fits. A capable machine runs a large model; a tight one runs a smaller model or a more heavily compressed file. When the graphics card cannot give a usable result, it moves to the CPU and chooses the path that works.

**It does not hide what is running.** The outcome of an automatic choice can be asked for: the name requested, the file actually opened, and whether a smaller file stood in, so a screen can show what runs and why. If the graphics card was pinned and cannot be used, it does not switch quietly; it fails and names the cause.

**The user can be asked first.** Before a download, the program can ask how much would be fetched and what is already there, so it can show the whole size on a consent screen and download only after. With downloads switched off, only stored models are used and no network request is made at all, so it runs in an environment cut off from the internet.

**It tells you each model's licence.** The built-in embedding, reranking, captioning and OCR models carry the licence of their weights on their registry entries, traced back to the original model where a converted model's own card leaves it out. Whether a model may go into a product can be checked in code.

## How it works

The part to look at in the figure below is the branch at "already stored?". Only the first run takes the left path; after that the stored model runs at once.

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

A model is named in three ways. The easiest is an alias such as `"default"` or `"auto"`; the name of a model repository can be given as it is, or a path on your own disk. There are two ways of running. A model in ONNX format runs inside the program; a model in GGUF format runs through a small inference server that the library manages. For graphics acceleration it picks CUDA on NVIDIA, Metal on Apple, Vulkan on AMD and Intel, and runs on the CPU when none fits.

The store follows the Hugging Face convention as it is, so a model another tool has already fetched is not fetched again.

## Three principles

<div class="principles">
<div><b>Start small</b>The base package is small and holds no models. Add only the packages of the features you use, and a model arrives at the moment it is needed.</div>
<div><b>Prepare when needed</b>There is no script to download ahead and no procedure for managing models. The first call downloads, and later calls use what is stored.</div>
<div><b>No preparation code</b>The tokenizer, the inference session and the conversion of input and output belong to the library. Two lines stay in the program: load, and use.</div>
</div>

## Where it fits

It fits a program whose documents and conversations cannot leave, a program that runs on a site with no internet, and a desktop program installed on the user's computer. For search, attach embeddings and reranking; for documents, text recognition and captioning; for meetings, speech to text, all in the same way. A loaded model can also be used through .NET's standard AI interfaces, so it is passed as it is to another library that takes them.

There are limits to know. It needs .NET 10 or later. A large model, as for text generation, needs ample graphics memory to be useful, while a small embedding model does fine on a CPU. The decision feature is for questions that choose among options; work that needs arithmetic or several steps of reasoning belongs to generation. Most voice models carry a non-commercial licence, so check before putting one into a product.

## Getting started

Add the package of the feature you want to the project. For embeddings:

```
dotnet add package LMSupply.Embedder
```

This example measures how similar two texts are. The first run downloads the model; later runs start at once.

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

To know the size before downloading, ask `LocalEmbedder.GetDownloadSizeBytesAsync("default")`. Other features are used in the same shape, as `LocalGenerator`, `LocalReranker` and `LocalTranscriber`. Guides for each feature are in the repository's documentation.
