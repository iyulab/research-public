---
slug: automl-search-audit
lang: en
title: "We changed the design 38 times, and counted the changes we threw away"
summary: "While building a tool that picks prediction models by itself, we tried 38 design changes. We went back through the records to see what became of each. Twenty-one were dropped and nine kept, and only three of those nine went straight in by meeting a bar set beforehand."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-25
updated: 2026-12-25
approved: 2026-12-25
areas: [automl]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "What became of 38 design changes to one AutoML search: a retrospective audit"
    date: 2026-12-25
    doi: "10.5281/zenodo.25606462"
  - kind: kit
    title: "Archive (labels of the 38 candidates · result rows · recount script)"
    doi: "10.5281/zenodo.25606462"
  - kind: software
    title: "MLoop (open-source AutoML tool)"
    url: "https://github.com/iyulab/MLoop"
related_tech: [mloop]
cite_doi: "10.5281/zenodo.25606462"
bibtex: |
  @techreport{jung2026automl,
    title       = {What became of 38 design changes to one AutoML search: a retrospective audit},
    author      = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25606462}
  }
---

Give some tools a table of last year's sales and they will build a model that predicts next month's. There are many ways to predict and each has many settings, so within a fixed time the tool tries a range of them and picks what fits best. This is called automated machine learning, or AutoML. We make and publish one such tool, [MLoop](https://github.com/iyulab/MLoop).

How good the result is depends heavily on what the tool tries first and how it spends its time, so we kept changing that part while we developed it: which method to start with, how many pieces to split the data into for each trial, when to give up on a poor candidate. After each change we compared the new version with the old one on a set of public tables, kept the change if it looked better, and undid it if not.

Usually only the changes that were kept get talked about. We reread the whole record, including what had been undone. In 29 benchmark reports and 72 development logs we found 38 design changes. We had dropped 21, kept 9 and left 8 undecided.

## How the nine got in

The idea was to write down beforehand how much better a change had to be. Rereading the record, we found that three of the nine had gone straight in by meeting such a bar. When the same records were classified a second time, it was two.

Of the other six, four were kept for reasons other than meeting a bar, and two were kept after an unclear result led us to measure further. Going from five pieces of data to three was one of those two. Fewer pieces make each trial shorter, so more candidates can be tried, but each score is less precise. Measured five times on each of 16 tables, the change was better on 6, equal on 7 and worse on 3. By our own bar that was "no conclusion". So we measured five more times. With all ten together it was better on 6 and worse on none, and we kept it.

Measuring again when the picture is unclear is natural. But we decided to do it after seeing the result, and the record does not tell us whether the 21 dropped changes were given the same chance. Choosing this way makes it easy for lucky changes to survive.

## Does it hold on tables it has never seen?

There was another worry. Nearly all the comparisons used the same 16 tables. It is like revising your study method thirty-eight times against one workbook: the method you end up with may suit only that workbook.

So we put together tables that had never been used to choose a design. We took the seven kept changes that can still be switched off, switched them all off at once, and compared the two versions on 23 of those tables. With the changes on, the tool was better on 15, equal on 7 and worse on 1. Running the very same program twice on 16 tables gives about 2 better and 1 worse, so this is clearly more than chance variation. Because all seven were switched together, we do not know which of them made the difference.

We compared the tool with others in the same way, this time on 25 tables with 60 seconds each.

```chart Figure 1. On how many of the 25 tables it was better, equal and worse.
sides
| Compared with | MLoop better | Equal | MLoop worse |
|---|---|---|---|
| XGBoost (default settings) | 20 | 2 | 3 |
| LightGBM (default settings) | 17 | 5 | 3 |
| FLAML | 6 | 7 | 12 |
```

XGBoost and LightGBM are widely used learning libraries, left here at their default settings. FLAML is the AutoML tool whose approach to searching we follow, and it is still ahead. Counting only the tables with a clear difference, its lead shrinks to 3 against 2, and on the other 20 it is hard to call either one better. That gives us no grounds to say we are ahead.

## Four the same, one different

While recounting, we found a problem in the way we had been judging.

To compare two settings on a table, we measure five times, dividing the data differently each time. We average the five differences and set the average against the amount it could wobble by chance, the standard error. If the average difference is smaller, we call the two equal; if it is larger, one of them is better.

When a search runs against the clock, two settings often arrive at exactly the same model. Four of the five differences may then be zero and only one not. Call that one d. The average is d/5. Work out the standard error and it is also d/5. However small or large d is, the two are always identical. Such a table lies exactly on the line between "equal" and "different", and which side it fell on was being decided by how the computer rounded the last decimal place. In a comparison of 16 tables, as many as 5 were like this.

```figure Figure 2. With four zeros the mean and the standard error stay the same length whatever d is. Move one other run slightly off zero and the verdict falls to one side.
boundary
```

We also looked at how strict the bar was. A difference of more than two standard errors is commonly taken as clear. That "two" is right when there are many measurements. With only five it should be 2.78 to be equally strict, and with three, 4.30.

We then set a rule for how many worse tables make a change "harmful" and counted the 38. The number depends on how these two points are settled. Count the tables on the line as different and use two, and there are 4. Count them as equal and use the stricter value, and there are none. The measurements are the same; only the conclusion moves. So the report gives no number of harmful changes. The 21 we dropped were not shown to be harmful, either. They were not shown to help.

## Two that could be checked

What we regret most is the order of things. For most of the changes the development logs say that the bar was set first. In the version history, only 2 of the 38 can be confirmed: the bar really was saved before the result. For the rest, bar and result were saved together. We have no reason to think the logs are untrue, but nobody except us has any way to check.

That makes our count of the 38 an audit of past work, with no plan fixed in advance. It covers one team, one tool and a limit of 60 seconds, and the people who built the tool did the looking. How the first 16 tables were chosen was never recorded. For 16 of the 38 changes the original measurements are gone, and we relied on the numbers written in the reports of the time. Whether other AutoML tools would also drop about half of their changes, these data cannot say.

The reading and classifying was done by a language model. Asked to do it again without seeing the first round, it reached the same outcome for 35 of the 38. Both rounds used models of the same family, so this shows consistency, not correctness. That is why we published the classifications, the surviving measurements and a script to recount them along with the report.

Since then, we save a file containing nothing but the bar before we run the experiment. It takes a few minutes, and next time someone else will be able to check the order.

---

The original is the technical report [*What became of 38 design changes to one AutoML search: a retrospective audit*](https://doi.org/10.5281/zenodo.25606462) (Jung, Kim, Lee, Yoon, 2026). It lists all 38 changes and the source of every table. The comparison program is in the [MLoop repository](https://github.com/iyulab/MLoop).
