---
slug: code-list-replacement
lang: en
title: "Six months of changing codes: how often was the automatic classifier right?"
summary: "From autumn 2020 the patient problem codes in US medical device reports were replaced over six months. We ran an automatic classifier over the reports from that period. Its overall accuracy hardly moved, but it was often wrong on reports that carried a new code."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-25
updated: 2026-12-25
approved: 2026-12-25
areas: [ai-oversight]
authors: ["Jung, Un Jong"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Does a stated precision hold while a code list is replaced over several months? A preregistered measurement on public medical device reports"
    date: 2026-12-25
    doi: "10.5281/zenodo.25600763"
  - kind: kit
    title: "Reproduction bundle (download → convert → run → tables)"
    doi: "10.5281/zenodo.25600763"
  - kind: software
    title: "Gil (open-source record keeper)"
    url: "https://github.com/iyulab/gil"
related_tech: [gil]
cite_doi: "10.5281/zenodo.25600763"
bibtex: |
  @techreport{jung2026replacement,
    title       = {Does a stated precision hold while a code list is replaced over several months? A preregistered measurement on public medical device reports},
    author      = {Jung, Un Jong},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25600763}
  }
---

When a medical device goes wrong in the United States, its manufacturer files a report with the Food and Drug Administration (FDA). The report carries a code for what happened to the patient: 1735 for a bacterial infection, 2252 for peritonitis. There is a code for nothing happening, too. For years one of them was 2199, "No Consequences Or Impact To Patient".

In September 2020 the codes began to change. Seventeen of the common ones, 2199 among them, were on their way out, and new ones such as 4582, "No Clinical Signs, Symptoms or Conditions", came in. It did not happen in a day. Until the following March, some reports carried old codes and others new ones.

What happens in those six months to a program that fills in such codes automatically? It has learned from past records, and past records contain almost none of the new codes. We measured it on 230,000 public reports.

## A program that answers only when it is sure

The program is [Gil](https://github.com/iyulab/gil), which we built and published. It looks at records people have already dealt with and suggests a code for a new one, but it does not answer every time. By working through past records again in order, it finds how similar a record has to be for about nine answers in ten to be right, and it speaks up only above that threshold. Each answer comes with an expected accuracy. An answer marked 0.93 is a promise that about ninety-three out of a hundred answers like it will be right.

The promise is only good while new records resemble old ones, and a change of codes undermines that. In [an earlier study](/en/research/code-list-revision/) of two code lists that were renumbered overnight, promises of 0.94 and 0.87 turned into 0.44 and 0.007 just after the change. So our hypothesis was that the promise would break here as well. We would call it broken if it exceeded the real accuracy by 0.05, and we wrote that down and fixed it before seeing any result.

## The hypothesis was wrong

Between mid-November 2020 and early March 2021, when the new codes were in full use, the program answered 21,446 of 40,421 reports. It promised 0.929 on average and was right 0.926 of the time. The difference was not 0.05. It was not even 0.01.

Had we stopped there, the conclusion would have been that gradual change is harmless. Then we divided the answered reports by the code they were eventually settled with.

| Settled code | Share answered | Promised accuracy | Actual accuracy |
|---|---|---|---|
| New | 0.340 | 0.936 | 0.808 |
| Old | 0.728 | 0.930 | 0.973 |
| Not part of the change | 0.582 | 0.917 | 0.967 |

On reports with a new code the program fell short of its promise by 0.128. On the rest it did better than promised, by enough to hide the shortfall in the total. The new-code reports took 27.5% of the answers and produced 71.7% of the wrong ones.

```figure Figure 1. A calculation that keeps each group at the accuracy in the table and changes only the share of new codes. Drag the point to see how sound the overall average looks while new codes are rare. Only the 27.5% point was observed.
hidden
```

Early on it was worse. In the first 76 days the program answered 193 new-code reports and got 13 right, while the expected accuracy attached to those answers averaged 0.951. Rare codes are often answered wrongly at any time, so the change of codes is not to blame for all of it. To someone relying on the answers, that makes little difference.

Why not simply stop the program from answering these? Because at the moment it answers, nobody knows that the report will end up with a new code. The table above can only be drawn once the right codes are in.

## The alarm did go off

We also ran a monitor that raises an alarm when fewer than seventy-five of the last hundred answers were right. In the earlier study, where the codes changed overnight, it had needed 54 and 163 records.

This time it went off 154 days after the change began, with seventy-four right answers. One more and it would have stayed silent. Through the first 76 days, when the new codes were being answered worst, it said nothing. The likely reason is that new codes were still rare, so mistakes on them were only a few in any hundred.

A copy of the program that threw away its old memory once the change was over mostly kept its promise. Over its first 1,000 records, though, it promised 0.991 and delivered 0.966. Clearing the memory did not make it honest at once.

## How far to trust a difference of 0.002

The 95% confidence interval around that 0.002 runs from −0.001 to +0.006. It is narrow because it rests on more than twenty thousand answers, and it seems to leave no room for a break of 0.05.

But the calculation assumes that the reports have nothing to do with each other, and they do. One manufacturer may file hundreds of similar reports about the same product. Get one of them right and the others tend to follow; get one wrong and they go wrong together. So instead of resampling single reports we resampled whole manufacturers. The interval widened to −0.026 to +0.063, and the 0.05 we had fixed at the start now lies inside it. There were 192 manufacturers with an answer, but a few of them dominate, and the information they carry is about what 6.5 manufacturers of equal size would give.

What we can say, then, is that a break of 0.05 was not observed in these data. They are not enough to say that the promise holds. The large shortfall on new codes in the first 76 days, on the other hand, survives the same treatment.

The table by code comes with a condition of its own. That split was not among the hypotheses; we found it while looking at the results. A difference found this way may have caught our eye by chance, and it needs to be stated as a hypothesis and measured again on other data.

## Where we broke our own rule

The document we fixed before the experiment said that no input would contain the correct code or its name. It also said that if any such condition failed, no result table would be published.

When we counted, 6.0% of the reports had the name of the correct code in the narrative of the event. The people who wrote them were just describing what happened, but by the letter of the document the condition had failed. The author took its purpose to be keeping the value of the code field out of the input, and published the tables. That reading was written down after the first run had started but before any output was read, and it was accepted after the main tables had been made. Leaving those reports out raises the difference to 0.010 and changes none of the three verdicts. It does not mean the condition was met, and a reader who disagrees with the reading is right to discount the tables accordingly.

The program and the test come from the same organization, and this was a single change of codes. We also assumed that the right answer comes back immediately. At work it may take weeks, or only the answers someone doubted get corrected, and then both the thresholds and the monitor have less to go on.

## What remains when the average holds

Statisticians separate two kinds of guarantee: one that holds on average, and one that holds within any group you care to pick out. The second is known to be impossible to meet exactly in every case with a finite amount of data. There are methods that keep a promise within groups named in advance. The group that failed here is defined by the right answer itself, so those methods cannot be applied as they are.

What can be done today is to keep separate books. While codes are changing, put the accuracy on reports settled with a new code next to the overall figure, and at least the mistakes will not disappear into the average. Whether there is a way to notice before answering, we do not know yet.

---

The original is the technical report [*Does a stated precision hold while a code list is replaced over several months?*](https://doi.org/10.5281/zenodo.25600763) (Jung, 2026). It also covers six other yearly revisions and comes with the scripts needed to reproduce the results. The tool used to run them is [gil-replication](https://github.com/iyulab/gil-replication). The FDA has since replaced some of its files, so a few of the secondary data sets can no longer be rebuilt exactly.
