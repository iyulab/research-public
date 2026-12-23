---
id: formology
lang: en
dek: "A design method that keeps the context and relationships that tend to vanish when work moves into a system. It takes the forms people use as evidence and draws the data structure and the flow of work from them."
license: CC BY 4.0
docs:
  - label: "README (Korean)"
    url: "https://github.com/iyulab/Formology#readme"
  - label: "Specification: rules and terms (Korean)"
    url: "https://github.com/iyulab/Formology/blob/main/docs/specification.md"
  - label: "Workshop guide (Korean)"
    url: "https://github.com/iyulab/Formology/blob/main/docs/workshop.md"
related_tech: [formdown, eyu]
approved: 2026-12-18
---

Before computers, a health club kept a membership card for each person. A name and phone number, a start date and a length, a tick beside "premium", the name of the trainer in charge: it all fits on one card. Anyone who reads it can tell how this person stands with the club.

Move that work into a system and the first screen is often "User registration". It asks for an ID and a password, the member becomes a user, and the trainer disappears. This method reverses the order. It puts the card on the table first and carries what is already written there into the structure of the system.

## What it solves

When a system is designed, a developer usually listens to the work and translates it into a developer's language. Lately there is a further demand, made on behalf of AI: design the ontology first. An ontology writes down the concepts in a line of work and how they relate, in a form machines can handle. Either way, the people who do the work find the result hard to read, and mistranslations surface only once the screens exist.

A form is different. The people who do the work made it and use it every day. What gets written, who fills it in and what gets attached are already settled. This method takes forms as the input to design, so the design begins where those people can check it in their own words.

### Isn't getting rid of documents the point of going digital?

Copy paper work onto a screen as it is, and slow work only becomes slow on a computer. This method sets out to do the opposite. It does not collect forms; it questions them. Who reads this? What happens if nobody fills it in? A form that has no answer does not enter the system. If "we have always done it" is the only reason, the form is marked as a candidate for removal.

What is taken from a form is not the look of the paper but the purpose, context, relationships and flow of the work held in it. The paper can go, but these have to remain in the system.

## What it does well

**The business side and the developers agreed on one list in a single workshop.** In the manufacturing case published with the method, every participant agreed on the spot to the list of forms the workshop produced. Over four months of development that list was never overturned: forms were added, but all of them as increments on it. What lay outside the list was another matter. The workshop had missed which devices people would use and how they would enter data, and rebuilding the screens took two weeks. This is one case, with no control group.

**Every result points to the form and the field it came from.** Each claim in the derived structure has to be able to point to the document and the field that produced it, and no claim is made without a source. Whether two documents refer to the same thing is answered with one of three: the same, unknown, or different. "Unknown" goes to a person.

**The rules can be judged.** Each rule ends with the observation that counts as breaking it, so whether it was followed is settled by observation, not by interpretation. The rules do not have to be met all at once either. They are grouped into profiles, so they can be adopted in parts, starting from the basic one.

## How it works

What to notice in the figure below is the two routes to the ontology. What a form states is computed by rule. What it leaves unstated is proposed by AI and then confirmed by a person.

```mermaid Figure 1. What a form states yields structure by rule. A proposal from AI takes effect only when a person confirms it.
flowchart TD
  F[Form] -- stated:<br/>computed by rule --> D[Data structure,<br/>relations, flow]
  F -- filled in --> W[Documents]
  W -- unstated:<br/>AI proposes --> H[A person<br/>confirms]
  D --> O([Ontology])
  H --> O
```

The rules follow what you can see on the form.

| What you see on a form | What it becomes in the system |
|---|---|
| One form | One main kind of data |
| A field | An attribute of that data |
| Rows that repeat | A list that belongs to it |
| A field picked from another form | A relation to that form |
| An attachment | The value as it was then, with its source |
| A document that must come first | Which forms can be written now |

Of these, **the difference between a field and an attachment** matters most. The contact person on a purchase order should point to whoever holds the job now. The copy of a business registration attached to a contract should stay as it was, even if the company moves. From a database alone it is hard to tell which values are copies frozen on purpose. So the method asks this question field by field and keeps the answer in the result. Where the business has not decided, the field is marked "undecided".

When AI makes a proposal, people are asked in the language of their work: not "are these two classes equivalent?" but "are these two the same customer?"

## Three principles

<div class="principles">
<div><b>Forms first, ontology as the outcome</b>This method does not reject ontologies. It only declines to demand one from everybody up front. People write forms, and the structure follows.</div>
<div><b>What is undecided stays undecided</b>Gaps are not filled with defaults. Whatever could not be carried over is counted and reported.</div>
<div><b>State in advance what would prove it wrong</b>The specification names three observations that would make us back down. One of them has been measured on two public standards with an indirect indicator. One result pointed toward falsification, the other was inconclusive, and both are published as they are.</div>
</div>

## Where to use it

Use it to bring one line of work that runs on forms, such as quality inspection or purchase requests, into a system. A workshop procedure is published with it: five to ten people, from the business and from development, spend half a day listing the forms, connecting the flow and sketching the important ones. The point is not to copy every existing form. Asking who reads a form, and what would happen without it, also shows which ones to drop.

Work in which no value is ever settled, such as real-time control or sensor signal processing, is out of scope. The method begins at the moment a signal is settled and becomes a document, like the equipment log written at the end of a shift.

## Getting started

What is published is a written specification, and there is no tool to install. Whether a person derives the structure by hand or a program does it, the same rules apply. To begin, put one form you use today on the table and ask the people who use it.

| Ask | What it tells you |
|---|---|
| What do you call this? | The name to keep in the system |
| Does someone fill it in, or does it fill itself in? | If it is a summary that fills itself in, it needs no input screen |
| Where do you pick this value from? | A relation to another form, or a fixed set of choices |
| If the other side changes later, should this change too, or stay as it was? | The value now, or the value then |
| What must exist before you can write this? | The order of the work |

The membership card comes out like this, if the trainer is picked from a staff list and the value shown should follow when an entry in that list changes.

| On the card | In the system |
|---|---|
| Name, phone, start date, length | Values written on the card |
| Type | Regular or premium |
| Trainer | A relation to the staff list, value now |

The full set of numbered rules is in the specification. The current version is 0.1.0, a draft, and chapter 7 records how far each claim has been confirmed. The documents are in Korean.
