---
id: mloop
lang: en
approved: 2026-12-17
dek: "A tool that trains and serves a model with your own data on your own computer, and closes — in a few commands — the loop in which the model's wrong answers in the field are noticed from evidence and learned from again."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/MLoop#readme"
  - label: "Constitution (what it is and is not)"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/CONSTITUTION.md"
  - label: "Guide"
    url: "https://github.com/iyulab/MLoop/blob/main/docs/GUIDE.md"
related_tech: [honeai, formbase]
---

If you have a table with the floor area, the number of storeys and the sale price of houses, you can build a model that predicts what an unsold house will go for. There are many ways to do it, and which one fits best differs from one set of data to the next. Usually a data scientist tries them one by one.

[MLoop](https://github.com/iyulab/MLoop), which we make, does the trying. Put the table in a folder, say which column to predict, and it tests a range of learning methods for a set time and picks the best model. The data stay on your own computer. Tables of numbers are the main case, and it covers sixteen kinds of task in all, including time series, images and text.

Making the model is the easier part. Once it is in use, a prediction model slowly begins to go wrong. Interest rates rise, a new station opens, people start looking for a different sort of house. That is where most of the work in this tool has gone.

## The loop of learning again

When the model in use gives an answer, the answer is recorded. Later, once the real price is known, the two are put side by side. The tool looks at how far the incoming data have moved from what the model learned on and whether its accuracy has dropped, and says when it is time to train again. A newly trained model takes over only if it does better than the old one, and if there is trouble the old one can be brought back. Put on a schedule, a single command makes one turn of this loop: it reads the confirmed outcomes and decides whether to roll back, train again or promote. A new model goes up only when it is clearly better on 40% of those outcomes that were kept out of training.

All of this is kept as files in one folder. The settings, the results of experiments and the model in use can all be opened and read, and they go into version control as they are. There is no database and no server that has to keep running.

## Next to other tools

How well does it find a model? We compared it with other tools on 23 public tables that had not been used in development. Each search had 60 seconds, and scores are averaged over five splits (version 0.60.0, December 2026).

```chart Figure 1. On how many of the 23 tables it was better, the same and worse.
sides
| Compared with | MLoop better | Same | MLoop worse |
|:---|---:|---:|---:|
| LightGBM (default settings) | 16 | 5 | 2 |
| FLAML | 6 | 8 | 9 |
```

It is mostly better than using a popular library at its default settings. FLAML, a tool that specializes in the search, is somewhat ahead of ours. If squeezing out the last bit of accuracy is the goal, FLAML is the better choice. MLoop is for when one tool should carry on from training into running the model and training it again. The scores on each table are in the [benchmark document](https://github.com/iyulab/MLoop/blob/main/docs/BENCHMARKS.md), and the designs we threw away are in [a research article](/en/research/automl-search-audit/).

## How do you know the new model is better?

Suppose the new model scores 0.91 and the old one 0.90. Should you switch? A difference like that can come about by chance. With a few hundred rows in the test, a different draw of rows may reverse the order.

So both models are given the same rows and compared row by row. If the task is to name a category, the rows both got right and the rows both got wrong say nothing about which is better. The ones that help are the rows only one of them got right. Pairing them this way means that a draw with many hard rows affects both models equally and cancels out, and a smaller difference can be seen with the same number of rows. The outcome is one of three: the new model is better, the old one is better, or they cannot be told apart. The third means more data are needed.

A high score can also belong to a useless model. In a process where two parts in a hundred are faulty, a model that always says "good" is right 98% of the time. A model that does no better than repeating the most common answer is refused when you try to put it into use. You can force it, but the reason stays on record as a warning.

## Complaints do not come in evenly

The hardest thing to handle is what comes back from the field. People report a prediction when it was wrong. Hardly anyone writes in to say it was right. Work out the accuracy from the reports alone, and a perfectly good model looks terrible.

For that reason the tool does not call for retraining on the strength of one accuracy figure. It also looks at whether there is enough evidence to judge, and when something cannot be measured yet it says so. The accuracy of a model nobody has checked is unknown, which is different from 0%. A handful of complaints should not be read as a sign of collapse.

This does not remove the slant. To learn the true accuracy, someone has to look up the real outcome for cases drawn at random, whether the prediction was right or wrong. A tool can show what is not known. It cannot save people the trouble of finding out.

## Trying it

It is used from the command line, in four steps.

1. Install the tool. All you need is the .NET SDK.
2. Choose the kind of task and create a project folder. Predicting a number, such as a price, is regression.
3. Train, giving the CSV file, the column to predict and the time to spend.
4. Predict on new data with the best model.

Tasks on images and text download the runtime they need the first time. Korean files saved in CP949 or EUC-KR are converted automatically. The commands are in the [repository](https://github.com/iyulab/MLoop#readme).
