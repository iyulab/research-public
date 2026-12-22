---
id: formbase
lang: en
dek: "Records are kept just as they arrive, and the shape of the table is decided later. When the columns change, the table is made again from the originals, and a value that cannot be read is left empty with the reason."
approved: 2026-12-23
license: Apache-2.0
docs:
  - label: README
    url: "https://github.com/iyulab/Formbase#readme"
  - label: "HTTP API"
    url: "https://github.com/iyulab/Formbase/blob/main/docs/API.md"
  - label: "Table store README"
    url: "https://github.com/iyulab/MorphDB#readme"
  - label: "Table store design philosophy"
    url: "https://github.com/iyulab/MorphDB/blob/main/docs/PHILOSOPHY.md"
related_tech: [formdown, eyu, formology]
---

Building a business system usually starts with drawing the tables. Which columns there are, which of them are numbers, which must be filled in: all of it is settled before the first record is taken. Yet before the work begins, nobody knows everything that will need asking. A few months later a column is added, the table is altered, and the records gathered until then have to be moved into the new shape.

This technology turns the order around. Whatever arrives, whether typed on a screen or sent by another system, is stored as it came, and a table is made from the originals when one is needed. If the table is not right, decide again and make it again.

## What it solves

When the table comes first, a record that does not fit it has nowhere to go. It is refused, or it goes in with a plausible default in place of what it said. The second is worse, because **nobody ever discovers a wrong value, while an empty one can still be filled in**.

Say three orders arrive like this.

```
{ "customer": "Hanbit", "total": 42 }
{ "customer": "Saebom", "total": "to be agreed" }
{ "customer": "Hanbit", "total": 18, "due": "2026-12-30" }
```

All three are stored as they are. Say that `customer` is text and `total` is an integer, and there is a table. "To be agreed" is not an integer, so that one cell is empty, and which field of which record could not be read, and why, is kept beside it. Add `due` as a date later, and when the table is made again the due date of the third record, already received, appears in it. Nothing was thrown away, so it can be brought back.

## What it does well

**It takes records before anything is decided.** A kind of record it has never seen needs no registration. When it answers that a record is stored, the record is kept, whether or not there is a table.

**A changed column needs no migration.** The table is a result that can be made again from the originals at any time. Add a column or change its type, and the records are read again in the new shape from the first one on. When only new records have arrived, only those are read.

**Corrections leave a history.** Correcting or withdrawing a record adds a new record; it overwrites nothing. The table shows the latest content, and the originals keep every version.

**A number can be traced to its records.** It answers questions that group, count, sum and filter, and returns the records behind a count along with it. Parts that repeat, like the items of one order, become rows of their own table and can be counted separately.

**When it cannot answer, it does not hand over an empty table.** No table yet, a table that has fallen behind new records, and a store that cannot be reached are three different answers. If some records could not be put in the table, it says how many.

## How it works

The part to look at in the figure is the arrow between the originals and the table. It runs one way. There is no path that changes the originals by editing the table; the table always comes from the originals.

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

People decide the columns. With a language model connected, names and types for columns nobody has decided can be proposed from the stored records. The model cannot change a column a person decided, and without a model everything else works the same.

A table whose shape keeps changing needs a store that can take the change. So we also built a store where tables and columns can be created and altered while it runs, and published it under the name MorphDB. It runs on PostgreSQL and keeps the names people use apart from the names inside the database, so renaming moves no data. Rules such as required values and links between tables are enforced by the database itself. The store can also be used on its own.

## Three principles

<div class="principles">
<div><b>The originals are the reference</b>The table is a result that can be made again. Records received are added to, not edited or erased.</div>
<div><b>What is unknown stays empty</b>A value that could not be read is not filled with a default. It is left empty, and the reason is kept.</div>
<div><b>Undecided is a normal state</b>A record whose columns are not all decided is not an error. It is simply not decided yet.</div>
</div>

## Where to use it

It suits inspections and intake whose questions change often, material that arrives from several places in slightly different shapes, and records that have to be gathered before anyone knows what will be analysed. It can be built into a .NET program or run as a service called over HTTP. Start small with everything in one file (SQLite), and build on PostgreSQL and the store above when it grows. Forms made as [input screens written as text](/en/technology/formdown/) can be taken in as well, and any setting that could not be carried over is named.

There are limits to know. It does not draw input screens. Nor does it find out how records of different kinds relate to each other. Run as a service, its first settings keep everything in memory, lost on restart, and set no access key; settle both before real use. It is still before 1.0, and some things change between versions. Both technologies are under the Apache-2.0 licence.

## Getting started

Start the service so that only your own computer can reach it.

```
docker run -p 127.0.0.1:8080:8080 ghcr.io/iyulab/formbase:0.42.1
```

From another terminal, send a record, decide the columns, make the table and read it.

```
H='Content-Type: application/json'; B=http://127.0.0.1:8080

curl -X POST $B/formtypes/orders/documents -H "$H" \
  -d '{ "customer": "ada", "total": 42 }'

curl -X PUT $B/formtypes/orders/declaration -H "$H" \
  -d '{ "tableName": "orders", "declarationVersion": 1,
        "fields": [ { "name": "customer", "type": "text" },
                    { "name": "total", "type": "integer" } ] }'

curl -X POST $B/formtypes/orders/projection
curl "$B/formtypes/orders/records?filter=customer:ada&orderBy=-total"
```

The first call sends a record before any column is decided. Make the last call before the table exists and, in place of an empty result, the answer says there is no table yet and names the request that makes one. To build it into a .NET program, start with the `Formbase.Core` and `Formbase.DependencyInjection` packages.
