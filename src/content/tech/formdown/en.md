---
id: formdown
lang: en
dek: "Text written much like Markdown becomes an input form. An open-source syntax and web components that define conditional fields, computed fields and validation in a single text."
approved: 2026-12-22
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/formdown#readme"
  - label: "Syntax"
    url: "https://github.com/iyulab/formdown/blob/main/docs/SYNTAX.md"
  - label: "Source editing and API"
    url: "https://github.com/iyulab/formdown/blob/main/docs/CORE_ARCHITECTURE.md"
  - label: "Comparison with other tools"
    url: "https://github.com/iyulab/formdown/blob/main/docs/COMPARISON.md"
  - label: "Demo"
    url: "https://formdown.dev/demo"
related_tech: [lowline, formbase, formology]
---

Say you need a form for requesting a quotation. The company name and e-mail address are required, the serial number should be asked only when the request is about hardware, and the amount should come out of quantity times price. In the syntax we have made, it is written like this.

```text
# Quote request

@company*: []
@email*: @[]
@kind(Request){hw=Equipment,sw=Software}: r[]
@serial(Serial number): [text visible-if="kind=hw"]
@quantity: [number min=1]
@price(Unit price): [number]
@amount: [number compute="quantity * price"]
```

This text is the form on the screen. The word after the at sign is the name of the field, the words in brackets are what people see, and the asterisk means required. Even without knowing the syntax you can read what the form asks.

A paper form could be changed by anyone. Once moved to a screen a form becomes code, and changing one phrase means waiting for a developer. What it asks and when it hides something can be found out only by reading that code. [formdown](https://github.com/iyulab/formdown) is a syntax and a set of web components meant to turn forms back into text that people can read and change. Headings and explanations are written in Markdown, and only the fields use this syntax.

## The rules sit next to the field

The serial number field carries `visible-if="kind=hw"`, and the amount carries `compute="quantity * price"`. When a field appears, when it is required, how it is calculated and how long or large it may be are all on that field's line. To find out why a form behaves as it does, look at the line.

Formulas may contain only numbers, field names and the four operations. They are not run as JavaScript, so that no code can slip in with a form somebody else wrote.

Reading does not stop at a badly written line. Write `@due: date`, and it tells you which character of which line is the problem and suggests `@due: [date]`. It also points out conditions that refer to a field that does not exist. This helps when a language model is asked to write a form, since its mistakes show up at once and the result is a short text that a person can look over.

The part that shows the form is a standard web component, so one tag puts it into React, Vue or plain HTML. Error messages are tied to their fields, and a screen reader reads them together.

## Letting programs edit without spoiling the text

Keeping a form as text creates a difficulty. People want to edit text, and programs want to edit data. When someone clicks a button to make a field required, the common approach is to read the text into data, change the data, and write the whole text out again. The line breaks, notes and ordering a person had put there are then tidied away to suit the program. Anyone to whom this has happened once will not edit the text by hand again.

To avoid that, reading the text also records from which character to which character each field came. Changing one required mark changes the characters in that place, and not a single other character. In version control you see only the line that was changed. In the other direction, when a program writes out a list of fields it holds as data, reading the text back gives the same fields.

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

The one list of fields read from the text determines the screen, the checks on input and the shape of the data. A server without a screen can check values with the same text, which leaves less room for the rules on the screen and the server to drift apart.

## Who owns the value of a hidden field?

Fields that hide under a condition raise a question without a single answer. Someone chooses "hardware", types a serial number, then changes their mind and chooses "software". The serial number field is gone, but its value is still there. Should it be deleted?

Deleting looks tidy, but a person who clicked the wrong option by accident and went back has lost what they typed. Keeping it means that a value nobody can see is quietly stored, and there will be a software request with a hardware serial number on it. Which is right depends on the business, and a form cannot decide it. formdown does not delete the value. It passes on whether the field was visible, and the program receiving it decides what to store.

For a similar reason it neither stores nor sends anything. A file field only hands the chosen file to the program. In exchange, one form can be used in several places. [The form that suggests answers from past records](/en/technology/lowline/) and [the engine that keeps records and makes tables](/en/technology/formbase/) both read the same text.

When showing a form written by somebody else, use version 0.32.1 or later and switch on `body-html="escape"`, which shows any HTML in the text as plain characters. It is not the default, and it is easy to forget.

## The same form in other tools

Several tools already define a form as data. We wrote one purchase request in four of them. It has nine fields, asks for a reason only when the purchase was not planned, and works the amount out from quantity and price.

| | formdown | JSON Forms | SurveyJS | Form.io |
|:---|:---|:---|:---|:---|
| Written as | Text | JSON Schema and a UI schema | JSON | JSON |
| Length of the definition | 420 characters | 1,342 | 892 | 1,451 |
| Calculated field | In the definition | In the app's code | In the definition | In the definition |
| Repeating rows | No | Yes | Yes | Yes |

The JSON is counted with all its spacing removed. formdown is short partly because it says less: this form writes no separate labels, and the JSON of SurveyJS and Form.io is normally made in a visual editor rather than by hand.

We then checked the same seven submissions without a screen, as a server would. The tools part in two places. A date that does not exist, such as 30 February, is refused by formdown and JSON Forms and accepted by SurveyJS and Form.io. An amount that is not quantity times price is taken as sent by JSON Forms, and worked out again by the other three. With formdown and Form.io, that has to be asked for, and so does refusing a department that was not among the choices.

For a form with repeating rows, such as an order with many items, the other three fit better. If your server is not written in JavaScript, a JSON Schema can be checked in many languages. For a form that people read and edit themselves, formdown is the shorter one. We did not compare appearance, speed or accessibility. We ran this comparison ourselves, and [the definitions, the submissions and the script](https://github.com/iyulab/formdown/blob/main/docs/COMPARISON.md) are public, so you can run it again.

## Trying it

The [demo](https://formdown.dev/demo) lets you write a form without installing anything.

In a web service it is used as a web component. Give it the text and the form appears, and before saving it checks the values against the rules written next to each field. Messages are in English by default, and Korean ones are included. Installation is described in the [repository](https://github.com/iyulab/formdown#readme). It has not reached 1.0.
