---
id: legateai
lang: en
dek: "A specification and library that separate what an AI agent may decide autonomously from what it must escalate to a person, and widen its autonomy only as far as its agreement with human judgment has been verified."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/LegateAI#readme"
  - label: "The method (how it works)"
    url: "https://github.com/iyulab/LegateAI/blob/main/docs/method.md"
  - label: "Records specification"
    url: "https://github.com/iyulab/LegateAI/blob/main/docs/spec.md"
approved: 2026-12-18
---

You give an AI agent that edits code a bug to fix. As it works, things to decide keep coming up. What to call a variable. Whether to delete a function nobody uses. Whether to move an old library to a new version. Whether to deploy the fix right away. If it asks about each one, there was little point in delegating. If it does not ask, one morning the deployment has already happened.

More detailed instructions do not solve this. In any real work, decisions turn up that nobody wrote down. What is needed is a way for the agent, faced with a decision it has never seen, to tell whether it may make it.

[LegateAI](https://github.com/iyulab/LegateAI), which we have published, is a specification of such a way and a .NET library. For each decision it returns one of three answers: decide alone and report afterwards; go ahead with your own choice, to be checked by a person later; or set out the options, ask, and wait.

## What it looks at before the track record

The judgment is made in a fixed order. First come three questions. Can a way of undoing it be named concretely? Is it within the work that was assigned? Will it stay invisible from outside? If any answer is no, the agent asks. The variable name passes all three. The deployment is visible from outside, so it is stopped, however well the agent has done until now.

```mermaid Figure 1. The order in which a decision gets its weight. Below the floor the agent asks, however good its record.
flowchart TD
  A([A decision comes up]) --> B[Floor:<br/>a way back,<br/>in commission,<br/>unseen outside?]
  B -- no --> Q([Ask])
  B -- yes --> C[Do recorded criteria<br/>cover it?]
  C -- none, or in conflict --> K([Ask about the criterion])
  C -- yes --> E[Enough agreement<br/>on this kind?]
  E -- yes --> S([Alone])
  E -- not yet --> P([Provisional])
```

Next it checks whether there is a written criterion for this decision. If "move to new versions as they appear" collides with "leave dependencies alone this week", the agent does not choose between them. It asks. And the question is not whether to upgrade this library but which of the two comes first. An answer about this one case brings the same question back next week. An answer about the criterion settles the decisions that follow as well.

The track record comes last. How often has the agent agreed with a person on decisions of this kind? With enough agreement behind it, it decides alone. If not yet, it goes ahead and a person checks later.

## Why approval does not count

The agent says "I will do A", and the person says "yes". Have they agreed? Count that as agreement, and trust builds up very quickly. An agent that has asked a hundred times and been approved a hundred times looks faultless.

But the person answered after seeing the recommendation. Someone busy may press the button without looking closely, and a plausible recommendation makes it hard to think of anything else. Approval does not tell you what the person would have chosen alone. LegateAI does not count it. Some of the decisions already made are drawn, and a person decides them again without seeing the agent's answer. Only a match here counts as agreement.

How they are drawn matters too. If the agent knew which decisions would be drawn, it could be careful with just those. So the key used for the draw is held by whoever deployed the agent, and not by the agent. The probability of being drawn is recorded before anyone judges, and whoever holds the key can repeat the draw later to confirm that it really came out that way.

When the model or its instructions change, it is treated as a different agent and the count starts over. What proved reliable last month was last month's model.

## The number 0.85

With the initial settings, an agent decides alone when a cautious estimate of its agreement over the last thirty re-judgments is at least 0.85 and at least twenty have accumulated since the last disagreement. One disagreement sends it back to the start. These numbers were chosen as a place to begin. There is no proof that they are right.

So we measured how much the rule leaks. We made an imaginary agent whose true agreement was 0.80, below the bar, and had it handle 10,000 decisions. The probability that it was allowed to decide alone at least once was 0.3866. Since it steps down at the first disagreement, the decisions it made alone came to 1.25% of the total over the long run. Set against nine other rules, ours was also on the slow side in letting good agents through. The details are in [a separate study](/en/research/promotion-gate/), which used the rule of version 0.1.0.

What worried us more in that study is what happens when similar decisions come in runs. If all twenty decisions in one stretch of work were right, they count as twenty pieces of evidence, but they may be the result of having understood the situation well once. How to count them is an open problem. It is also a reason for asking, before looking at the track record, whether something can be undone and whether it shows from outside. Even if the way of measuring trust is wrong, what cannot be undone still comes to a person.

LegateAI's part ends with the judgment. Which criteria to have is up to the user, and the screens for re-judging and for showing questions have to be built by the product.

## Trying it

Ask whether a decision that is visible from outside may be made alone, and this is the answer.

| Question | For this decision |
|:---|:---|
| Is the way back written down? | Yes |
| Is it within the work entrusted? | Yes |
| Is it visible from outside? | Yes |
| **May it be made alone?** | **No, because it is visible from outside** |

There is a .NET library and a command-line tool. The records are JSON, so agents written in other languages get the same judgment from the tool, one line in and one line out. Installation and the record specification are in the [repository](https://github.com/iyulab/LegateAI#readme). The project is at an early stage, and the specification is a draft, 0.2.
