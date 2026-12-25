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

Before computers, a gym kept a registration card for each member. On it were the name and telephone number, the starting date and the term, a mark for premium members, and the name of the trainer in charge. Anyone who saw the card knew how this person stood with the club.

When this work is moved into a system, the first screen is often "User registration". It asks for an ID and a password. The member has become a user, and the trainer is nowhere to be found. That something is missing comes out only when somebody calls to ask who this member's trainer was.

It does not happen because developers are lazy. Someone listens to a description of the work and translates it into their own language, and the people who know the work cannot read the translation. Few employees could look at a diagram of a data structure and say that the trainer is missing. Show them the card they use every day, and they see at once what is not there.

[Formology](https://github.com/iyulab/Formology) is a design method that relies on this. It starts from the forms people already use, and not from a newly drawn diagram. It is not a program but a public document that sets out the rules so that anyone can follow them.

## What a form already says

Put a form on the table, and a good deal of the system's shape is already visible.

| Seen on the form | Becomes in the system |
|---|---|
| One form | One central kind of data |
| A field | An attribute of it |
| Repeating rows | A list that belongs to it |
| A field chosen from another form | A relationship to that form |
| A document that has to exist first | The order of the work |

Up to here it is a matter of applying rules. For what the form does not say, for instance that two customers are really the same company, an AI can look through accumulated documents and make suggestions. Even then the people doing the work are asked in their own terms. Nobody can answer "Are these two classes equivalent?", but they can answer "Are these two the same customer?"

This is not a proposal to copy paper onto a screen. That only makes slow work slow on a screen. For each form the first questions are who reads it and what would happen if it were not filled in. If nobody can answer, the form does not go into the system. If the only answer is that it has always been done, it is a candidate for removal.

At one manufacturing site, everyone at a workshop agreed on the list of forms on the spot, and over four months of development that list was never overturned. More forms were added, but all of them built on the list. What the workshop had missed was how and on what device data would be entered, and redoing the screens took two weeks. This is a single case with nothing to compare it to.

## The same name in two kinds of field

What the method is most particular about is whether the value in a field is the value now or the value then.

A purchase order has the name of a contact person. If that person's telephone number changes, the number shown with the order had better change too, because it is needed for calling them now. The copy of the supplier's business registration attached to the same order is different. Even if the supplier has moved, the address at the time of the contract must stay as it was. The first is a pointer to another record. The second is a picture of how things were, kept fixed.

On paper the difference could be seen. One was written in a field, the other was stapled to the back. In a database both are easily reduced to the same supplier number, and at first nothing goes wrong. Then the supplier moves, and the addresses on hundreds of old contracts change to the new one all at once. They cannot be put back, because the old address no longer exists anywhere.

Keep everything as copies instead, and the contact person's old number stays all over the system. Nor can one tell from a finished database which value is a copy fixed on purpose and which is an old one that somebody forgot to update. The intention of whoever built it is not in the data. So for every such field the question is asked: if it changes over there, should it change here, or stay as it was? The answer is written into the design. If the business has not decided, nobody guesses, and it is left marked as undecided.

## Can the method be wrong?

Design methods have a weakness: they are hard to refute. If things go well, it was the method, and if they go badly, it was not followed properly. We have done two things to avoid this.

One is that each rule comes with what would count as breaking it. Every item in a design, for example, must be able to point to the field of the form it came from. If a single item cannot, the rule has been broken. That leaves little to argue about.

The other is that the specification names three conditions under which we would admit that the method itself is wrong. We tested one of them indirectly on two public standards. On one the result went against us, and on the other it was inconclusive. The specification reports both as they are. The evidence for the method at present amounts to one case and this. To say more would take data from several sites, set against sites that did not use it.

Some work is outside its scope. Real-time control and sensor signals, where there is no moment at which a value is settled, are not covered. It begins where the signal is written into the machine log at the end of a shift.

## Trying it

There is nothing to install. Take one form that is in use now and ask the person who uses it.

| Ask | What it tells you |
|---|---|
| What do you call this? | The name to use in the system as well |
| Who fills it in, or does it fill itself in? | Whether an input screen is needed |
| Where do you choose this field from? | A relationship to another form, or a fixed set of options |
| If it changes over there, should it change here, or stay? | The value now, or the value then |
| What document has to exist before you can use this? | The order of the work |

A [guide to the workshop](https://github.com/iyulab/Formology/blob/main/docs/workshop.md), in which five to ten people from the business and development lay out their forms for half a day, is public too. All the rules are in the [specification](https://github.com/iyulab/Formology/blob/main/docs/specification.md), currently a draft, version 0.1.0.
