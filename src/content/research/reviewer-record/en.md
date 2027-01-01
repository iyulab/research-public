---
slug: reviewer-record
lang: en
title: "Whose standard is in an approval?"
summary: "We analysed 206,942 verdicts that people gave on code changes by AI agents. When two people disagreed about the same change, the one who had been stricter before was the one who asked for changes 78% of the time. Twenty approvals by one person carried about as much information as verdicts by four different people."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-31
updated: 2027-01-01
approved: 2027-01-01
areas: [ai-oversight]
authors: ["Jung, Un Jong"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "Whose Approval Is It? One Reviewer's Record and Another's Verdict on Pull Requests by AI Agents"
    date: 2026-12-31
    doi: "10.5281/zenodo.25827364"
  - kind: kit
    date: 2026-12-31
    title: "Analysis code (Python)"
    doi: "10.5281/zenodo.25827364"
  - kind: preregistration
    title: "Pre-registration"
    doi: "10.5281/zenodo.25702530"
related_tech: [legateai]
cite_doi: "10.5281/zenodo.25827364"
bibtex: |
  @techreport{jung2026approval,
    title       = {Whose Approval Is It? One Reviewer's Record and Another's Verdict on Pull Requests by AI Agents},
    author      = {Jung, Un Jong},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25827364}
  }
---

Two people review the same code change. One approves it, and the other asks for it to be fixed. They looked at the same code and came to different verdicts.

Perhaps the change was a borderline case. But suppose you open their past records and find that one of them nearly always approves, while the other often sends work back. You could guess who asked for the fix without looking at the code.

How good that guess is has started to matter because of AI agents. Rules are appearing that let an agent act alone once people have approved its work enough times. If an approval carries a good deal of the reviewer's own standard, twenty approvals from one person are not the same evidence as approvals from many. In [an earlier study](/en/research/verdict-dependence/) we saw that people differ widely in how often they approve. This time we checked whether the difference shows up even when they judge the same piece of work.

## 694 repositories, 206,942 verdicts

We collected the changes that agents proposed on GitHub from April to December 2026 and the first verdict each person gave on them. The repositories are ones where, in earlier data, at least two people had each judged five or more changes by one agent. The questions, the calculations and even the sentence that each outcome would be allowed to support were fixed in a public record before any of these verdicts was read. All three tests set in advance came out in the expected direction.

## In 78% of the splits, the stricter person had sent it back

There were 2,183 changes, in 200 repositories, on which the first two people disagreed. Using only the verdicts each had given earlier in the same repository, we marked the one with the lower approval record as the stricter, and then looked at which of them had asked for changes this time. If past records had nothing to do with it, the answer would be half and half.

It was 78%, with a 95% interval of 71 to 81%. Whether the first person had approved or had asked for changes made little difference, at 79% and 77%. Both people were looking at the same change, so it does not help to say that one of them had been given the harder work.

This does not mean that the stricter person was right. The records do not say who was.

## Twenty approvals, counted in people

One person's verdicts resemble each other. The first few show roughly where that person's standard lies, and each one after that adds less. Once we know how alike the verdicts are, we can work out how many different people's verdicts would carry as much information as twenty from one person.

The answer was 4.0, with an interval of 3.5 to 4.6. By the same calculation, no number of approvals from one person would ever be worth more than 4.7 people. Among those who had given twenty or more verdicts the figure was a little higher, 4.9, and less certain, from 3.9 to 6.0.

This is an amount of information worked out from correlations. So we also made a direct comparison in the earlier data: after five approvals in a row, how far did a third person's requests for changes fall, when the five came from one person and when they came from three or more? They fell to 0.81 and 0.80 of the usual rate, and no difference was shown. The figure of 4.0 cannot be used to claim that approval by several people is that much safer.

## After a run of approvals

After a run of approvals, we set the next verdict by the same person beside the next verdict by somebody else. The table shows how often changes were asked for.

| Approvals in a row | Same person | Another person |
|:---|---:|---:|
| 5 | 4.1% | 5.3% |
| 10 | 2.4% | 5.5% |
| 20 | 1.7% | 5.5% |

A person who has just approved twenty in a row nearly always approves the next one. Other people were not carried along. Each row comes from a different set of records, so it should not be read as a gap that widens over time, and these values were not tested. Requests for changes are also uncommon in these records to begin with.

Predicting the next verdict told a similar story. Starting from a prediction that knows only the overall approval rate, a person's own past record removed 27% of the error (log loss). The record of other people who had judged the same agent in the same repository removed 9%.

## Is it because an AI wrote the code?

From the same repositories we also collected 733,013 verdicts from 2024, before coding agents were widespread, when people reviewed changes written by people. And we looked at 247 repositories outside the chosen set.

```mermaid Figure 1. How often the person with the stricter record was the one who asked for changes, when two people disagreed (%). Chance would give 50%. Only the first bar was tested. Data: Jung (2026), CC BY 4.0.
xychart-beta
  x-axis ["Agents' changes", "Before agents", "Other repositories"]
  y-axis "Share (%)" 0 --> 100
  bar [78, 75, 81]
```

All three point the same way. People had different standards long before AI. Studies of paper reviewing and grant reviewing have found for years that reviewers often disagree. We also compared whether the personal part is larger for agents' work, and no difference was shown.

## What an approval record should keep

A record of approvals is about the work, and it is also about the person. To tell the two apart later, the record has to say who judged. From a bare total of «20 approvals» there is no way to recover whether it holds one person's standard or the judgment of several.

We have called it a standard, but it may be a role. Someone responsible for security may be strict about security alone, and these data cannot separate the two. Nor does the study say how a rule for handing over authority should be set. But a rule that counts people's agreement, like [the autonomy specification we publish](/en/technology/legateai/), should be able to answer whose agreement it was as well as how many times it was given.

---

The original is the technical report [*Whose Approval Is It? One Reviewer's Record and Another's Verdict on Pull Requests by AI Agents*](https://doi.org/10.5281/zenodo.25827364) (Jung, 2026). The definitions of the tests, all the estimates, the limits and the analysis code are in the same record. The raw data, from which people could have been identified, were deleted after the analysis. The direct comparison of five approvals was added after the results were seen, and uses [AIDev](https://huggingface.co/datasets/hao-li/AIDev) (Li, Zhang, Hassan, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), the dataset in which the questions were first found.
