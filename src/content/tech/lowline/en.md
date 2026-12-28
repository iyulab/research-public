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

A report of an equipment fault has three fields: which machine, what is wrong, and which team should take it. The first two are written down as seen. The third is a judgment. Someone who has worked there for years looks at the machine and the symptom and writes the team. Someone new has to ask. The answer is in the old reports, and the form does not tell them.

[Lowline](https://github.com/iyulab/lowline) is our technology for letting a form learn from past records. The form says, for each field, whether it is written down as seen or judged.

| Field | Input | Kind |
|:---|:---|:---|
| Machine | text | written as seen |
| Symptom | text | written as seen |
| Team | one of equipment, accounts, payroll, facilities | judged by a person → suggested |

Only the field that is judged gets a suggestion. Fill in the machine and the symptom, and one appears for the team, along with the records it is based on. It becomes a value only when a person accepts or corrects it, and the outcome is evidence for the next suggestion.

There is an app for Windows, ready to use, and an engine to put into your own program. The app keeps documents as ordinary files in a folder on your computer and works without an account or a connection. Documents written on the same form can be seen together as one table.

## Suggestions that are not made

Automatic completion is everywhere, and much of it ends up being switched off. If it is often wrong, people stop reading it, and then the right suggestions are no use either. It is worse when it is plausibly wrong. A busy person accepts it, and the wrong value becomes a confirmed record.

So whether to suggest anything is decided separately for each field. It goes through the accumulated records again in order, looks for a line above which its suggestions would have been right at least 80% of the time, and shows only suggestions above that line. In a field where no such line is found, it shows nothing, and says whether there are too few records or whether what was written does not determine the answer. The calculation is done by [the library that finds answers in records](/en/technology/gil/) and needs no language model. With a model attached, it can also read values from a photo or a piece of text and suggest those.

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

At the beginning there is nothing to learn from, so there are hardly any suggestions. If you have records already, you can put them in, but only ones that a person really confirmed.

## Next to simpler ways

Would it not do to fill in the commonest value, or the one used last time? We replayed public records in order of time and compared the engine with seven simple methods, among them a rule that counts which value is commonest for each value of another field. Correcting one wrong suggestion was taken to cost as much as four right ones save, and the net gain is the share of right values less that price, in percent. These are our own measurements.

| Public records | Suggested | Right when suggested | Lowline, net | Count rule, net | Best of the others |
|:---|---:|---:|---:|---:|---:|
| Fire investigations (6 fields) | 31.1% | 89.3% | 14.4 | 7.8 | 2.3 |
| Consumer counselling (3 fields) | 27.3% | 86.2% | 8.4 | 2.4 | 8.2 |
| Severe injuries (4 fields) | 3.7% | 81.1% | 0.2 | −1.7 | 0 |
| Device recalls (1 field) | 0% | | 0 | −5.1 | 0 |

On the fire records it was ahead of all seven, and on the counselling records level with filling in the commonest value. In the last two sets it suggested almost nothing, which did no harm there and no good. On a form where a wrong value is corrected at a glance, the picture changes. If a wrong suggestion costs only what one right one saves, the count rule is level on the fire records and ahead on the counselling records. How to run the same comparison on your own records is in the [comparison document](https://github.com/iyulab/lowline/blob/main/docs/comparison.md).

## Measuring whether suggestions help

Once it is in use, you can see what share of suggestions was accepted. If it is 90%, were 90% of them right? No. People lean towards an answer that is in front of them. When it is unclear whether a fault belongs to the equipment team or the facilities team and "equipment" is on the screen, they choose equipment, including those who would have chosen facilities if nothing had been shown.

A value accepted like that is stored and supports the next suggestion. The suggestion moves the person, and the person's answer backs up the suggestion. Judged by acceptance, things seem to be improving, when what is really happening may be that an initial slant is setting hard.

To find out, you need answers from people who have not seen a suggestion. About one time in twenty, Lowline hides it. The suggestion is made but not shown, and is compared with what the person writes unaided. No answers that were pulled along get into this comparison, so it shows properly how often suggestions are right. Trials of medicines hide who got the real drug for the same reason.

It has a price. One time in twenty, help that could have been given is withheld. Hide less often and the nuisance shrinks, but it takes longer to learn the accuracy. A place that handles twenty reports a day collects one comparison a day, and a hundred take more than three months. If the accuracy changes in the meantime, you find out late.

Nor does this show whether the answer was really right. That the suggestion matches what a person wrote unaided means that the two agree. It does not mean the team fixed the fault. If work has always been sent to the wrong team, it will learn precisely how to send it to the wrong team. Every method that takes records as evidence rests on this limit, and that is why the confirming is always done by a person.

## Trying it

[Download the app](https://github.com/iyulab/lowline-releases/releases/latest) and choose an empty folder. A sample form is included. The syntax of forms is described in [input forms written as text](/en/technology/formdown/).

For your own web service, add the engine to the server and the form element to the page. On saving, what was suggested and what the person did with it are passed on together with the values and count as evidence for the next suggestion. Installation and an example server are in the [repository](https://github.com/iyulab/lowline#readme). The engine is under the MIT licence and the app under AGPL-3.0, and both are at an early stage.
