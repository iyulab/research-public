---
id: formdown
lang: en
dek: "A few lines written like text become an input form as they are. An open syntax and web components that keep conditional fields, computed fields and validation inside one readable document."
approved: 2026-12-22
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/formdown#readme"
  - label: "Syntax"
    url: "https://github.com/iyulab/formdown/blob/main/docs/SYNTAX.md"
  - label: "Source editing and API"
    url: "https://github.com/iyulab/formdown/blob/main/docs/CORE_ARCHITECTURE.md"
  - label: "Demo"
    url: "https://formdown.dev/demo"
related_tech: [lowline, formology]
---

A quote request, a checklist, an application. On paper, a form was a document anyone could change. Moved to a screen, it becomes code. Adding a field or changing a phrase takes a developer, and finding out what the form asks means reading the code.

This technology turns the form back into a document. It adds a syntax for fields to Markdown, a way of writing in which headings and lists are marked with plain characters, so one file reads as text and opens as a form.

## What it solves

This is the whole of a quote request form.

```
# Quote request

@company*: []
@email*: @[]
@kind(Request){hw=Equipment,sw=Software}: r[]
@serial(Serial number): [text visible-if="kind=hw"]
@quantity: [number min=1]
@price(Unit price): [number]
@amount: [number compute="quantity * price"]
```

After the at sign comes the field's name, in parentheses the words people see, and the asterisk marks a required field. With these seven lines, company and email must be filled in, the serial number appears only when "Equipment" is chosen, and the amount fills itself in from the quantity and the unit price. Headings, explanations and tables go between the fields as ordinary Markdown, and a field can also sit in the middle of a sentence.

## What it does well

**The form's rules are written as text too.** When a field shows or hides, when it becomes required, what it is computed from, and the checks on length, range and format are all written next to the field. Nobody has to search code to learn a rule. A computed value reads only numbers, field names and arithmetic, and is never run as code.

**A mistake in the text is never passed over quietly.** When a line cannot be understood, reading neither stops nor drops it without a word. It returns a list saying what is wrong, at which line and column, and the correction when it can tell what was meant: for `@due: date` it suggests `@due: [date]`. A condition that names a field the form does not have is reported as well.

**A program can edit the form without spoiling the text.** Every field remembers where it was written in the source. One attribute of one field can change while the rest of the text stays exactly as it was. In the other direction, a list of fields held as data can be written out in the same syntax, and reading it back gives the same fields. A form made by a tool or an AI model stays a text that people can read and correct.

**It fits any screen.** The part that shows the form is a standard web component. It goes in as one tag in React, Vue or Angular, or in a plain HTML page that uses none of them.

**Forms are usable by everyone from the start.** An error sentence is tied to its field, so a screen reader reads them together, and the areas people press to choose an option meet the minimum size in the web accessibility guidelines. A long list of choices becomes one that narrows as you type, and a form already answered can be shown again as read-only.

## How it works

The part to look at in the figure is the list of fields in the middle. That one list, read once from the text, decides the screen, the checks and the shape of the data.

```mermaid Figure 1. Reading the text gives a list of fields and a list of problems. The screen and the schema come from the fields, and the values entered are checked by the same rules. Fields remember their place in the source, so a program's edit goes back into the text.
flowchart TD
  S([Text that describes the form]) --> P[Read]
  P --> F[Fields: name, type, rules, place in the source]
  P --> D([Problems: where, and how to fix])
  F --> U[The form on screen]
  F --> C([Schema: the shape of the data])
  U --> V[Check the values entered]
  C --> V
  V --> R([Values the program receives])
  F -- change one field --> S
```

There are three packages. `@formdown/core` is the engine that reads the text and produces HTML and a schema, `@formdown/ui` is the web component that shows the form, and `@formdown/editor` puts the text and the form side by side. With the engine alone, a server without a screen can get a form's schema and check values.

### Where a form written as text leads

Because the form is text and its fields are data, the same file serves the next step as it is. [Forms that learn as they are used](/en/technology/lowline/), which suggest values from past records, read this text, and which fields take suggestions is written in it too, as `suggest:role=judged`. An [engine](https://github.com/iyulab/Formbase) that keeps filled forms as typed data and builds tables from them reads it as well. This is where the idea of [system design that starts from the form](/en/technology/formology/), in which the form is the model of the business, continues into tools.

## Three principles

<div class="principles">
<div><b>The text is the original</b>A form is one readable text. The screen and the schema come from it.</div>
<div><b>Problems are shown</b>Reading never fails, and whatever could not be read is reported. An empty list of problems is the sign of a clean form.</div>
<div><b>Values belong to the program</b>The value of a hidden field is not erased. The program, told whether the field was visible, decides what to store.</div>
</div>

## Where it fits

It fits where forms change often: site checklists and intake forms whose owners edit the wording and the fields themselves, forms kept under version control with the text around them, and surveys or applications placed inside a document. When an AI model drafts a form, the result is a short text that a person can skim and correct.

There are limits to know. This technology draws and checks the form; storing or sending the values is the program's job, and a file field only hands the chosen files over. When showing a form someone else wrote, turn on the setting that shows HTML in the body as plain characters (`body-html="escape"`). It is still before 1.0 and some things change between versions, so read the changelog before upgrading.

## Getting started

You can write a form in the [demo](https://formdown.dev/demo) without installing anything. For a project, add the web component.

```
npm install @formdown/ui
```

Put the text in `content` and the form appears. `validate()` checks the values by the rules written on each field and shows a sentence under the ones with a problem; `data` holds the values entered, by name.

```
import '@formdown/ui';

const form = document.createElement('formdown-ui');
form.content = '@company*: []\n@email*: @[]';
document.body.append(form);

function save() {
  if (form.validate().isValid) {
    console.log(form.data); // { company: "…", email: "…" }
  }
}
```

Validation sentences are in English by default. Pass your own through `form.messages`; Korean ones come with `@formdown/core/messages/ko`.
