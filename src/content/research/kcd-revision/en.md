---
slug: kcd-revision
lang: en
title: "Same number, different meaning: what a revision does to disease codes"
summary: "When the Korean disease classification moved from its 7th to its 8th edition, 1,796 codes disappeared. Harder to spot are the 29 that kept their number and took on another meaning. We measured the revisions in four code lists and eight million death records."
type: technical-report
status: "Technical report — not peer-reviewed"
published: 2026-12-25
updated: 2026-12-26
approved: 2026-12-26
areas: [knowledge]
authors: ["Jung, Un Jong"]
affiliation: iyulab
outputs:
  - kind: technical-report
    title: "What a revision of the Korean disease classification looks like in the code list and in the death records: a descriptive measurement, KCD-6 to KCD-9"
    date: 2026-12-25
    doi: "10.5281/zenodo.25621234"
cite_doi: "10.5281/zenodo.25621234"
bibtex: |
  @techreport{jung2026kcd,
    title       = {What a revision of the Korean disease classification looks like in the code list and in the death records: a descriptive measurement, KCD-6 to KCD-9},
    author      = {Jung, Un Jong},
    institution = {iyulab},
    year        = {2026},
    type        = {Technical report},
    doi         = {10.5281/zenodo.25621234}
  }
---

A medical certificate in Korea carries a short code next to the name of the illness: I46 for cardiac arrest, X47 for a gas poisoning. The codes come from a national standard, the Korean Standard Classification of Diseases (KCD), and the national cause-of-death statistics are counted with them too. Medicine changes, so every few years the KCD is revised.

A revision leaves work for whoever keeps the data. Past records carry old codes and new records carry new ones, and to see a trend the two have to be joined. The usual way is to compare the old list with the new, find the codes that are gone, and convert only those. A code found in both lists is left alone. The number is the same, so it must be the same disease.

We checked whether that holds. We compared the code lists of four editions, KCD-6 to KCD-9, code by code, and counted how the codes were used in 8,020,357 death records from 1997 to 2025.

## Codes that went and codes that stayed

The largest revision was the one from the 7th to the 8th edition. Of 22,506 codes, 1,796 disappeared, or 8.0%. From the 8th to the 9th it was only 108, or 0.5%. Two revisions of the same classification differed in size by more than ten times.

A code that is gone is easy to find: look it up in the new list and nothing comes back. The trouble is with the ones that stay. The statistical office publishes a crosswalk, a table that says where each old code belongs in the new edition. Set beside the code lists, it turns up something odd. Some numbers are still in the new list, yet the crosswalk sends the old code to a different number. The number has taken on another meaning.

From the 7th to the 8th edition there were 29 such codes, and 28 of them sat in four categories for gas poisoning. These categories use a fourth character for detail. Up to the 7th edition it stood for the **place** of the event; from the 8th it stands for the **substance**. A 4 that had meant one kind of place now means "source unknown".

If you compare only the two lists, these 28 look like codes whose name was edited. There are 646 of those, even after leaving out changes of spacing and punctuation. Only the crosswalk shows that codes with a new meaning are hidden among them.

## Can codes be joined by name?

There is not always a crosswalk. For the revision from the 6th to the 7th edition we found none by code. A common way out is to join codes that share a name: if a code that vanished and a code that appeared are called the same, only the number has changed.

We graded this method on the two revisions that do have a crosswalk. It joined 18 codes, and all 18 agreed with the crosswalk. On precision alone that is a perfect score. But the crosswalks join 1,786 and 91 codes, and the names found 3 and 15 of them: 0.2% and 16.5%. The method made no mistakes and missed nearly everything.

## In eight million records the break was small

If 8.0% of the list disappeared, one would expect a large break in the records as well. According to the statistical office, death records are coded under the 7th edition up to 2020 and under the 8th from 2021. Codes that fell out of use in 2021 held 2,781 of the 2020 records, or 0.91%. Of those, 2,115 were on a single code, "cardiac arrest, unspecified". That code was not even removed from the list. Its use stopped, and we could not find out why.

The codes in a list are not used equally often. Hundreds of rarely used ones can go without leaving a mark on the records. And the records can shift more in a year that is not the announced boundary: the largest share of newly used codes was not in 2021 but in 2011, the year the 6th edition came into force. The revision of the list and the break in the records differed both in size and in place.

## Records announced as one edition and written like the next

Following the four changed categories through the records turned up something stranger. We counted which character was written in the fourth place each year.

```chart Figure 1. What was written in the fourth place in the records of the four changed categories.
shares
| Year (records) | Fourth is 4 | Fourth is 2 | Others |
| --- | --- | --- | --- |
| 2019 (2,416) | 87.2% | 0% | 12.9% |
| 2020 (2,043) | 84.4% | 0% | 15.6% |
| 2021 (2,136) | 5.0% | 80.5% | 14.5% |
| 2022 (1,999) | 5.7% | 78.4% | 16.0% |
```

Up to 2020 the records are in the 7th edition, so the fourth character should be a place. Among the places, 0 is the home. Yet from 1997 to 2020 there is no 0 anywhere in the four categories. Read as places, the records would say that in 24 years not one of these events happened at home.

We read them differently: the records are announced as the 7th edition, but the fourth character is already written in the sense of the 8th, as a substance. If so, someone who converts the old records with the crosswalk will follow the rules exactly and still get them wrong, because values already in the new sense are converted a second time.

So there is one more step before applying a crosswalk. Look at the distribution of the codes and check that the records really are written in the sense of the edition they are announced under. The edition named in the documents and the edition in the data can differ.

## How far this reading is confirmed

The evidence differs by year. For 2016 and 2020, the file layouts supplied with the data give the fourth character the names of substances. For the other years we inferred it from the distribution.

There is evidence against it as well. The codebook that came with the 2020 data gives the same characters the names of places, so two documents for one year disagree. It is also possible that when old records were converted, unknown values were all filled in as 4. In that case the 4 in the old records was never written with a substance in view. Our data cannot separate the two, and the provider has not confirmed our reading. Either way, a trend that uses the fourth character should not be drawn across from 2020 to 2021. Counted by three-character category, it can be.

The number 29 is also only what the crosswalk reveals. If a change was not recorded there, this method cannot count it. Between the 6th and the 7th edition, where there is no crosswalk, 6,996 codes changed their name, and we do not know how many changed their meaning. Nobody but us has yet repeated the counts. The source records and the crosswalks are not ours to pass on, so the report gives counts only; the same data can be obtained from the provider.

A change of codes also affects automatic classifiers that learned from past records. Two earlier studies measured what happens to their accuracy when the numbers change [in a single day](/en/research/code-list-revision/) and [over six months](/en/research/code-list-replacement/). What we saw here comes before that. Whether for a classifier or for a statistic, the first thing to check is which edition the numbers in the records belong to.

---

The source is the technical report [*What a revision of the Korean disease classification looks like in the code list and in the death records*](https://doi.org/10.5281/zenodo.25621234) (Jung, 2026), which has the full table for each revision and the related work. The death records are the Causes of Death Statistics (annual data, type A, 1997–2025) of the Ministry of Data and Statistics, Republic of Korea, provided by MDIS. The code lists and crosswalks come from the ministry's statistical classification portal. The counting and the interpretation are the author's and are not the view of the ministry.
