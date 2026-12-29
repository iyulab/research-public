---
id: formbase
lang: en
dek: "A data engine that stores raw data before any schema is defined and builds tables later as projections. When the schema changes, tables are rebuilt from the raw data, and a value that cannot be mapped is left empty with the reason."
approved: 2026-12-23
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/Formbase#readme"
  - label: Benchmarks
    url: "https://github.com/iyulab/Formbase/blob/main/benchmarks/README.md"
  - label: "HTTP API"
    url: "https://github.com/iyulab/Formbase/blob/main/docs/API.md"
  - label: "Table store README"
    url: "https://github.com/iyulab/MorphDB#readme"
  - label: "Table store design philosophy"
    url: "https://github.com/iyulab/MorphDB/blob/main/docs/PHILOSOPHY.md"
related_tech: [formdown, eyu, formology]
---

Three orders have come in.

| Order | What came in |
|:---|:---|
| First | customer Hanbit, amount 42 |
| Second | customer Saebom, amount "to be agreed" |
| Third | customer Hanbit, amount 18, due 2026-12-30 |

The amount of the second is not a number. A system whose amount column holds numbers will refuse to store this order, or, following a rule somebody once wrote, turn the amount into 0 and store that. The third order has a due date, which the first two lacked. If nobody made a column for it, it is thrown away.

Business systems usually begin with the table. Only after deciding which columns there are and which hold numbers do they accept a first record. But before the work starts, nobody knows everything that will need asking. [Formbase](https://github.com/iyulab/Formbase), which we have published, turns the order around: it keeps whatever comes in just as it came, and makes the table when one is needed.

## A table is something you can make again

All three orders are stored as they arrived. Tell it later that the customer is text and the amount is an integer, and at that point a table appears. The second amount cannot be read as an integer, so that cell stays empty, and a separate note says which field of which record could not be read and why.

When the due date becomes important a few months on, you add it as a date and make the table again, and the due date of the third order shows up. It was not thrown away on arrival, so it can be recovered. There is no separate job of moving old data into a new shape. Reading the originals again from the start gives the new table. If only new records have been added, only those are read.

```mermaid Figure 1. Records are first stored as originals. Once the columns are decided, the table is made from them, and what could not be read is kept aside with the reason. Decide the columns again, and the table is made again from the same originals.
flowchart TD
  I([Input screens · other systems]) --> R[(Original records<br/>only ever added to)]
  D[Decide the columns] --> P[Read the originals<br/>into a table]
  R --> P
  P --> T[(Table)]
  P --> S[What could not be<br/>read, and why]
  T --> Q([Filter · count · sum])
  S -. decide again .-> D
```

The way from originals to table runs in one direction. Changing the table does not change the originals. A correction, too, is added as a new record, and the table shows the latest one, so everything that was there before the correction is still there. An accountant does the same: a wrong line in the ledger is not erased, and a line that corrects it is added. Content that has to go, such as personal data, is the exception. Someone holding a separate key for it can erase what a record says, and when and why it was erased stays on record.

## When the shape of the table keeps changing

To add columns often and rename them, the database holding the table has to put up with it. In an ordinary database, changing the shape of a table is a delicate operation. So we built a separate store on top of PostgreSQL that can create and change tables and columns while it is running, and published it as [MorphDB](https://github.com/iyulab/MorphDB). It keeps the names people use apart from the names inside the database, so a renaming moves no data. Rules such as required values and links between tables are enforced by PostgreSQL itself.

To start small you can do without it and keep everything in one SQLite file.

## The several meanings of empty

What took the most care in this design is the empty cell. When an amount is empty in the table, there may be several reasons. Perhaps nobody entered it. Perhaps somebody did, and it could not be read as a number. Perhaps a new record has come in and the table has not been made again yet. To someone adding up the orders these are three different stories. Leave out the second order without a word and show a total of 60, and the person who receives that number does not know an order is missing.

So the answers come with their state. If some records could not be put into the table, it says how many. If the table is behind the originals, it says that. If no table has been made, it says there is no table and does not return an empty result. Ask for a total, and it also returns which records made up the sum, so that a strange number can be followed back to the originals.

Keeping all the originals lets you put off a decision. It does not make the decision go away. Whether an order still under negotiation should be left out of the total or treated as a state of its own has to be settled by someone who knows the business. A language model can suggest names and types for fields nobody has defined, but it cannot change what people have defined. What is different is when the decision is made. It no longer has to be made before the first record arrives. It can wait until such an order has really turned up, and if it was the wrong decision, you can start again from the originals.

Because the originals keep piling up, this takes more storage. Formbase does not draw input screens. For those you can use [forms written as text](/en/technology/formdown/) or anything else.

## Compared with other ways

A team at home with databases can do the same by hand: put the originals in a JSONB column of PostgreSQL and make the table a materialized view, or use an existing library. We compared these ways on one machine with the same documents.

| | Formbase | JSONB + materialized view | Marten |
|:---|---:|---:|---:|
| Bringing a table of a million up to date after 1,000 more records | 0.06 s | 1.3 s | 0.02 s |
| Making a table of a million again after its shape has changed | 64 s | 1.2 s | 17 s |
| Storing one record (median) | 0.36 ms | 0.10 ms | 0.17 ms |

[Marten](https://martendb.io) is a widely used .NET library that stores documents and events in PostgreSQL. On speed alone there is no reason to choose Formbase. Marten is faster on all three rows, and the view is faster on everything but keeping a large table current. A view is computed again from the start each time, while Formbase and Marten read only what is new.

The reason to choose Formbase shows when a form changes. If the sender one day writes `quantity` where it used to write `qty`, the other ways silently fill with empty cells. Formbase reports that 1,000 records carry a `quantity` nobody declared and that `qty` is missing from 1,000. Write the former name into the declaration, and the values under both names come together in one column. What takes new SQL for a view, or new C# and a release for Marten, is one line of a declaration here. While the table is being made again, readers keep the one they had.

Putting records straight into a table without keeping them takes the least space, and what turns out to be needed later cannot be recovered from the earlier ones. The method and the other results are in the [benchmark document](https://github.com/iyulab/Formbase/blob/main/benchmarks/README.md).

## Trying it

It runs as a single container and is used over HTTP. The steps are those of the orders above.

1. Send the orders. No field has been defined yet.
2. Define the fields the table should have, and their types.
3. Have the table made.
4. Read it, filtered and sorted.

With the initial settings the data are held in memory and vanish on restart, and there is no access key, so both need to be set before real use. The [README](https://github.com/iyulab/Formbase#readme) explains how to run it, and the [HTTP API](https://github.com/iyulab/Formbase/blob/main/docs/API.md) document describes the requests. It has not reached 1.0.
