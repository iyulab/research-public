---
id: mloop
lang: en
approved: 2026-12-17
dek: "A tool that trains and serves a model with your own data on your own computer, and closes — in a few commands — the loop in which the model's wrong answers in the field are noticed from evidence and learned from again."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/MLoop#readme"
  - label: "Constitution (what it is and is not)"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/CONSTITUTION.md"
  - label: "Guide"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/GUIDE.md"
related_tech: [honeai]
---

Picture a shop owner who keeps a few years of sales records in a spreadsheet. They want to know what will sell next month, and how much, but cannot hire a data scientist. With MLoop they put the table in a folder and type one command; MLoop tries several learning methods on its own and picks the predictive model that fits best.

Making the model is not the end. A model out in the field starts to go wrong — the customers change, the seasons change. MLoop records the answers the serving model gives, compares them with what really happened to show what has changed, and compares a retrained model with the old one on the same data so that only the better one goes up. MLoop's goal is to let one person turn this whole loop with nothing but the tools they installed.

## What it solves

Putting one predictive model into the field usually takes several tools and people: data preparation, model selection, training and deployment. MLoop shrinks this to three commands — `init` → `train` → `predict` — with nothing but the .NET SDK. It is built on Microsoft's ML.NET and fills the gap left by the discontinued ML.NET CLI.

## How it works

What to notice in the figure below is that training does not happen only once.

```declart Figure 1. The loop MLoop closes. It learns again from the serving model's answers, compares on the same data, and promotes only a model that passes the gate.
kind = "flow"
view = "cycle"

[[items]]
label = "Serve"
emphasis = "primary"

[[items]]
label = "Log outcomes"

[[items]]
label = "Drift, sample"

[[items]]
label = "Retrain"

[[items]]
label = "Compare"

[[items]]
label = "Gate"

[[items]]
label = "Promote"

[[items]]
label = "Roll back"
```

Training searches ML.NET's trainers and picks the best one by a score taken over several folds of the data. Serving calls the same commands from the command line, HTTP or MCP, and once logged answers and real outcomes pile up, commands tell you which input columns moved (`drift`) and whether it is time to retrain (`trigger check`). The loop in the figure holds together because these commands read and write files in the same folder.

## Three principles

<div class="principles">
<div><b>State is files</b>A project is one folder. Configuration, experiments, the production model, logs and feedback are human-readable files you can diff and commit to git. There is no database.</div>
<div><b>A silently wrong answer is the worst defect</b>When it cannot be sure, it does not answer; it says what to do next. The text trainers, for example, read only characters in the Latin-1 range, so when a column would lose more than half of its characters, training does not start and MLoop names what can read that column instead.</div>
<div><b>A command starts, does one thing and exits</b>Nothing stays running. Only <code>mloop serve</code>, which offers the model over HTTP, is an optional server over the same files.</div>
</div>

## Where to use it

| Data | What it can do |
|---|---|
| Tables | Classification, regression, ranking, recommendation; anomaly detection and clustering without labels |
| Time series | Forecasting, anomaly detection |
| Images | Classification, object detection, anomaly scores from normal pictures alone |
| Text | Classification, sentence similarity, named entities, question answering |

That is sixteen tasks in all. The table tasks come with the tool; image and text tasks download their runtime when needed. Agents call the same commands a person types, over MCP, `--json` or HTTP — no generated code is executed and no language-model key is needed.

## Getting started

```
dotnet tool install --global mloop
mloop init my-ml-project --task regression
cd my-ml-project
mloop train datasets/train.csv --label price --time 60
mloop predict
```

How to install, the commands for each task and the measured limits are in the repository's documentation.
