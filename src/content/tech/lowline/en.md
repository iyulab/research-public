---
id: lowline
lang: en
dek: "Forms filled in again and again learn from the records people confirmed. Values for the empty fields are suggested with what they rest on, and nothing is suggested until the records show it is right often enough."
approved: 2026-12-22
license: [MIT, AGPL-3.0-only]
docs:
  - label: "Engine README"
    url: "https://github.com/iyulab/lowline#readme"
  - label: "App README"
    url: "https://github.com/iyulab/lowline-desktop#readme"
  - label: "Suggestions and learning"
    url: "https://github.com/iyulab/lowline-desktop/blob/main/docs/suggestions.md"
  - label: "Download the app"
    url: "https://github.com/iyulab/lowline-releases/releases/latest"
related_tech: [formdown, gil]
---

Checklists, intake slips, defect reports. Fill in the same form a few hundred times and the answer to some fields is plain before you write it. This machine with this symptom always goes to that team. Yet the form never learns that, and a newcomer has to ask from the beginning.

This technology makes a form learn as it is used. It suggests values for empty fields from the records people confirmed, and learns again from whether they took a suggestion or changed it. Nothing is saved until a person confirms it.

## What it solves

Forms that fill themselves in are common. The trouble is wrong suggestions. When they are often wrong, nobody looks at them; when they are plausibly wrong, they are saved as they are. A form that suggests has to know **when to stay silent** as well as what to say.

Here a form is written as text, and that text also says which fields take suggestions.

```
@equipment: [text]
@symptom: [text]
@owner: [radio options="equipment,accounts,payroll,facilities" suggest:role=judged]
```

Equipment and symptom are written down as seen; the owner is a judgment. Once the first two are filled in, a suggestion appears for the owner. It shows what it rests on, and becomes a value only when a person takes it.

## What it does well

**It checks that it is right before it suggests.** The engine replays the confirmed records in order and picks, for each field, the threshold at which its suggestions were right at least 80% of the time. A field that has not reached it is shown nothing, with the reason, and how close it has come can be read.

**Suggestions cannot praise themselves.** Count only the values people took with a suggestion in view, and suggestions always look right. So about one time in twenty the suggestion is held back and the person writes the value, so accuracy is measured on values written with nothing in view.

**It can suggest from the first day.** Records you already have are learned first, on one condition: only records a person actually settled. Values a program filled in by itself are not used for learning.

**It works on your own computer, without a model.** Suggestions that come from the records need no language model. The desktop app keeps documents as plain files in a folder you choose, and every feature works offline without an account. Connecting a language model adds suggestions read from a photo or a piece of writing, and those too go in only when a person takes them.

**A form is already a table.** In the app, documents written with one form gather into one table, a row per document and a column per field, to filter and export as CSV.

## How it works

The part to look at in the figure is the line that goes back up. What a person confirmed becomes the grounds for the next form.

```mermaid Figure 1. A judgment field is given a suggestion in the light of the confirmed records. Below the threshold, the form says why and leaves the field to the person. Either way a person confirms, and the result becomes a record again.
flowchart TD
  O([Fields written as seen]) --> Q{Were such suggestions<br/>right often enough?}
  Q -- yes --> S[Suggest, with<br/>what it rests on]
  Q -- no --> N[No suggestion,<br/>and the reason]
  S --> P[A person takes or<br/>changes it and confirms]
  N --> P
  P --> R[(Confirmed records)]
  R -- grounds for the next one --> Q
```

Two technologies are inside. One is [a syntax for writing forms as text](/en/technology/formdown/): the fields' names and types, and which of them take suggestions, are all in that text. The other is [the technology that suggests values from past records and decides how far to trust them](/en/technology/gil/). On top of these, the engine looks after what happens while a form is filled in. It records what was shown and whether the person took it, changed it or turned it down, and turns that into something to learn from.

There are two things to use. The **engine**, to put into your own program, comes as .NET and Rust packages and a `<lowline-form>` element for web pages. The **desktop app**, ready to use, is built on the same engine.

## Three principles

<div class="principles">
<div><b>A person confirms</b>A suggestion is not a value. It becomes one when a person takes it and saves, and only what was confirmed is learned from.</div>
<div><b>It says when it does not know</b>A field without a suggestion says why: too few records yet, or nothing in this one that settles it.</div>
<div><b>Records belong to those who keep them</b>The engine opens no connection of its own. Where the records live is decided by whoever runs it.</div>
</div>

## Where it fits

It fits work where the same form is filled in again and again and a few of its fields are judgments: equipment checks, fault intake, defect reports, sorting requests. Where a business program already exists, the engine adds suggestions to the forms on its screens; where there is none, start with the app.

There are limits to know. Until confirmed records gather, there are few suggestions. The 80% behind each threshold is measured on replayed records and is not a guarantee for records to come. It is at an early stage and some things change between versions. The app is released for Windows; the engine is under the MIT licence and the app under AGPL-3.0.

## Getting started

To try it at once, [download the app](https://github.com/iyulab/lowline-releases/releases/latest) and choose an empty folder. It starts with one sample form.

For your own web service, add the engine to the server and the element to the page.

```
dotnet add package Lowline
npm install @iyulab/lowline-form
```

```
<lowline-form src="/lowline" form="intake" record="r-17"></lowline-form>
<script type="module">
  import '@iyulab/lowline-form'
  const form = document.querySelector('lowline-form')
  form.content = '@customer: [text]\n@owner: [select options="kim,lee"]'
</script>
```

The routes between the element and the server, and a sample server that implements them, are in the repository. Calling `form.save()` sends the values together with what was shown and what the person did with it, and the engine learns from that.
