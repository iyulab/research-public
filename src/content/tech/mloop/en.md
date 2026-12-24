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
related_tech: [honeai, formbase]
---

Picture a shop owner who keeps a few years of sales records in a spreadsheet. They want to know what will sell next month, and how much, but cannot hire a data scientist. They put the table in a folder and type one command, and this tool tries several learning methods on its own and picks the predictive model that fits best.

Making the model is not the end. A model out in the field starts to go wrong — the customers change, the seasons change. The tool records the answers the serving model gives, compares them with what really happened to show what has changed, and compares a retrained model with the old one on the same data so that only the better one goes up. The goal is to let one person turn this whole loop with nothing but the tools they installed.

## What it solves

Putting one predictive model into the field usually takes several tools and people: data preparation, model selection, training and deployment. This tool shrinks it to three commands — `init` → `train` → `predict` — with nothing but the .NET SDK. It is built on Microsoft's ML.NET and fills the gap left by the discontinued ML.NET CLI.

## What it does well

**It tells you whether a difference between two models is chance.** A slightly higher score does not make the new model better. The gap may be one that flips with which rows happened to be drawn. For classifiers and regressors, `mloop evaluate --against` scores both models on the same rows, pairs them row by row, and gives the difference with its 95% interval. The verdict is one of three: the candidate is better, the baseline is better, or the two cannot be told apart.

**It judges the retraining signal by the weight of the evidence.** Feedback from the field tends to arrive mostly for wrong answers. The tool judges a drop in accuracy on the evidence gathered, not on a single figure, so a handful of complaints does not read as a collapse. A condition that cannot be measured yet is not counted as met and is shown as empty, because an accuracy nobody measured is not 0%.

**A model no better than a trivial baseline is not promoted.** A model that does no better than always answering the most common class is refused, with the reason, when you try to promote it. Promoting it anyway takes an explicit force, and the reason is still printed as a warning.

**The answers programs read stay the same across versions.** In `--json` output, the HTTP API and the MCP tools, a field keeps its name, its type and its meaning. The promise holds now, before 1.0. When a field has to change, the release notes say so, and the tool's own build fails on a change they do not name.

**It reads the files people actually have.** Korean text saved as CP949 or EUC-KR is converted automatically, and Hangul stored in decomposed form is read as the same text.

## How it works

What to notice in the figure below is that training does not happen only once.

```declart Figure 1. The loop the tool closes. It learns again from the serving model's answers, compares on the same data, and promotes only a model that passes the gate.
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
<div><b>A silently wrong answer is the worst defect</b>When it cannot be sure, it does not answer; it says what to do next. The text trainers, for example, read only characters in the Latin-1 range, so when a column would lose more than half of its characters, training does not start and the tool names what can read that column instead.</div>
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
