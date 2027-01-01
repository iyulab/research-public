---
slug: code-list-revision
lang: en
title: "What happens to automatic classification the day the codes are renumbered"
summary: "The codes used to classify everyday records are renumbered every few years. From that day on, a classifier trained on past data is wrong with high confidence. Using Chicago food inspections and US workplace injury reports, we measured how wrong, and what can notice it."
type: preprint
published: 2026-11-16
approved: 2026-12-17
updated: 2027-01-01
areas: [ai-oversight]
authors: ["Jung, Un Jong", "Kim, Su Il", "Lee, June Hyung", "Yoon, Sung-joon"]
affiliation: iyulab
outputs:
  - kind: preprint
    title: "Preprint"
    date: 2026-12-31
    doi: "10.5281/zenodo.24069103"
  - kind: kit
    title: "Reproduction kit (public data → main tables)"
    url: "https://github.com/iyulab/gil-replication"
  - kind: software
    title: "Gil (open-source record keeper)"
    url: "https://github.com/iyulab/gil"
related_tech: [gil]
cite_doi: "10.5281/zenodo.24069103"
bibtex: |
  @misc{jung2026code,
    title  = {When a code list is revised, a stated precision stops holding: a measurement on two public record streams, and a monitor that notices},
    author = {Jung, Un Jong and Kim, Su Il and Lee, June Hyung and Yoon, Sung-joon},
    year   = {2026},
    note   = {Preprint},
    publisher = {Zenodo},
    doi    = {10.5281/zenodo.24069103}
  }
---

When a food inspector in Chicago finds a problem in a restaurant, the report gets a violation number. Until June 2018 the numbers ran from 1 to 70. On 1 July a new food code took effect and they were reassigned, from 1 to 64. Forty-five numbers exist both before and after. They just no longer mean the same thing. Until June, number 38 was about ventilation. From July it was about insects and rodents.

People get the new rule book and write the new numbers. It is another matter for a program that fills in the number by looking at past records. From tens of thousands of inspections it has learned that descriptions like this one get that number, and overnight what it learned is false. The program does not know.

This is not unusual. Classifications of diseases and of workplace injuries get a new edition every few years. We took two public sets of records and measured how wrong a program is just after such a change, and whether it can notice when nobody tells it.

## The promise a program makes

The program we tested is [Gil](https://github.com/iyulab/gil), which we have published. For a new record it looks for similar old ones and suggests a number, and when it is unsure it gives no answer and leaves the record to a person. How similar is similar enough is worked out by going through the old records again from the start. Given a target of 0.9, it finds the line above which nine answers in ten used to be right, and answers only above that line. Each answer comes with an expected accuracy, which is a kind of promise.

We prepared two copies. One kept its memory from before the change and went on working. The other emptied its memory on the day of the change and started again. Everything else was the same. Besides the Chicago records we used the severe injury reports of the US Occupational Safety and Health Administration (OSHA), whose injury codes moved to a new edition in 2024.

## The first 1,000 records after the change

| Records | Program | Answered | Promised accuracy | Actual accuracy |
|---|---|---|---|---|
| Chicago | Kept its memory | 655 | 0.940 | 0.441 |
| Chicago | Started again | 356 | 0.969 | 0.975 |
| OSHA | Kept its memory | 153 | 0.869 | 0.007 |
| OSHA | Started again | 0 | no answers | no answers |

In Chicago the program that kept its memory promised 0.940 and got fewer than half right. On the OSHA records it answered 153 times and was right once. The copy that started again answered less but kept its promise, and on the OSHA records, knowing nothing, it answered nothing at all. In that situation this is the right thing to do. Even counting correct answers in Chicago, the copy that answered less comes out ahead, with about 347 against about 289.

Given time, the first copy improves too, as records with the new numbers pile up and push out the old memory. In Chicago it kept its promise again from about the 5,000th record on. On the OSHA records it did not recover within the 17,746 available.

If the date of the change is known in advance, it is clear what to do: split the memory on that day.

## If nobody says anything

In practice a new edition often goes unnoticed by the people running the software. So we let the program follow the records from the beginning without telling it about the change, and attached a simple monitor. It raises an alarm when fewer than seventy-five of the last hundred answers whose outcome is known were right. That is all it does.

It went off 54 records after the change in Chicago and 163 records after it at OSHA. Before that, through nearly 90,000 records in each case, it had never gone off.

There was not always much room to spare. At its worst before the change the program was right 92 times in a hundred in Chicago, but 77 times on the OSHA records. Three more mistakes would have set off a false alarm, and three more sensitive settings of the monitor did give false alarms there. Anyone using this on their own records should first look at how much the figure normally moves.

## Why not watch the confidence instead?

It seems there should be a faster way than waiting for the right answers. A classifier gives a score for how sure it is each time it answers. When the world changes, the spread of those scores should change too, so one could watch that. A public tool contains a check of this kind, and we ran it on the same records.

First, what happens without the check. Two tools that had been trained and had their thresholds set before the change went on answering nearly every record after it, and were right 0.004 of the time in Chicago and 0.064 at OSHA. When we added the check on changes in confidence, the two cases came apart. In Chicago it stopped all 480 batches it looked at. On the OSHA records it stopped none.

On the OSHA records the classifier was exactly as confident after the change as before. On reflection that is no surprise. The descriptions of accidents had not changed. A report of a broken finger reads the same in January as it did in December. What changed was the number that belongs to it, and a classifier that sees only the text has nothing to find odd.

Statistics distinguishes the two. In one kind of change, what comes in is different. In the other, what comes in is the same and the right answer is different. The first can be noticed from the inputs or from the confidence. The second cannot, even in principle, be noticed without looking at right answers. The OSHA case, where the text stayed the same and only the numbers changed, is of the second kind. In Chicago the classifier's confidence moved along with the numbers, which is why the check caught it. Our monitor went off in both cases because it counted right answers, not because it is especially refined.

We also checked whether resetting the threshold would be enough. We left the classifier alone and chose the threshold again from new records, and in both cases it could not answer a single one. As long as the classifier points to old numbers, no threshold will produce right answers. Training it again on new records brought it back near the target, about where our own program was after starting again. The difference between those two is not one that makes either better.

## The price of counting right answers

What it comes down to, then, is who supplies the right answers and when. We assumed that they come back as soon as the program has answered. If at work they are confirmed a month later, an alarm due after 54 records also comes a month later. And if people simply accept whatever is suggested, wrong answers are counted as right and the monitor may never go off.

Nor does an alarm prove that the codes have changed. On a set of recall records we ran later, it went off once although the classification was the same as ever. One company's recalls from nine days had all come in together. That is why the monitor only reports and does not clear the memory by itself. A person looks at why it went off and decides.

In both of these cases the numbers changed in a single day. What happens when old and new codes are mixed for six months is the subject of [a later study](/en/research/code-list-replacement/), and there the monitor took much longer to go off.

---

The original is the preprint [*When a code list is revised, a stated precision stops holding*](https://doi.org/10.5281/zenodo.24069103) (Jung, Kim, Lee, Yoon, 2026). It also reports what happens with other targets and other classifiers, and how the monitor behaved on eleven sets of records with no revision. [gil-replication](https://github.com/iyulab/gil-replication) rebuilds the main tables from public data. The Chicago data are still being updated, so rates may differ by up to 0.002.
