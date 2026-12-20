---
id: undoc
lang: en
dek: "A Rust library that takes the content out of Word, Excel and PowerPoint files with the structure of headings, lists and tables intact, and writes it as Markdown, plain text or JSON."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/undoc#readme"
  - label: "Try it in the browser"
    url: "https://iyulab.github.io/undoc/"
  - label: "API documentation"
    url: "https://docs.rs/undoc"
  - label: Changelog
    url: "https://github.com/iyulab/undoc/blob/main/CHANGELOG.md"
approved: 2026-12-20
---

Most people have pasted a Word report into a plain text editor at some point. The words arrive, but the headings no longer stand apart from the body, and a table turns into a pile of words out of line. A person can still read it by remembering the original. A program that has to read it in their place cannot.

undoc is a library that takes the structure out of an office document along with the words. It keeps which lines are headings and which are list items, and which table cell belongs to which column, and writes the result as Markdown, plain text or JSON.

## What it solves

Most of what an organisation knows sits in Word documents, Excel sheets and PowerPoint decks. Before any of it can be indexed for search or read by a language model, it has to become text. If the structure is lost at that step, every later step works with less. Without headings a document cannot be split where its meaning changes, and once a table falls apart nobody can tell which number belongs to which item.

One part of a table that breaks easily is a merged cell. When one header cell spans the two columns below it, writing the cells out one after another shifts every later header one place over, onto data that is not its own.

undoc reads these files with that structure kept. It handles the current formats (DOCX, XLSX, PPTX) and the binary formats of the 97-2003 era (DOC, XLS, PPT).

## What it does well

**Whether structure survives is measured on a public benchmark.** No public dataset pairs Word documents with a ground truth in Markdown, so the 200 ground-truth documents of the public [opendataloader-bench](https://github.com/opendataloader-project/opendataloader-bench) were typeset as Word documents and the output was scored with that benchmark's own evaluator. undoc 0.16.0 scores 0.993 overall, out of 1.

| What is measured | Score | Documents scored |
|:---|---:|---:|
| Overall | 0.993 | 200 |
| Text in reading order | 0.991 | 200 |
| Table structure | 0.970 | 42 |
| Heading structure | 0.996 | 107 |

This test measures whether the structure a document declares survives extraction. It is a different test from the PDF benchmark, where structure has to be inferred from the layout of the page, and the scores cannot be set side by side. The script that builds the corpus and the scoring steps are in the repository's [benchmark document](https://github.com/iyulab/undoc/blob/main/docs/BENCHMARKS.md), so anyone can run it again.

**A result with something missing is not called a success.** A result that quietly skipped one slide or one sheet cannot be told apart by whoever receives it. A successful result from undoc is always the whole document.

**Merged cells are carried in the way the use needs.** Choose among the default, where a spanning header stays above its own data, a rendering that keeps the merge itself, and one where a single row reads on its own.

## How it works

The thing to look at in the figure is the document structure in the middle. Whatever the format, a file is first read into the same structure, and all three outputs come from it.

```mermaid Figure 1. A file's format is detected, the file is read into one document structure, and the three outputs come from that structure. If a part cannot be read, an error comes back instead of a result.
flowchart TD
  F([Office file]) --> D[Detect the format]
  D --> P[Read into a document structure]
  P -- a part cannot be read --> E([Error: what failed])
  P --> S[(Sections · paragraphs · tables · pictures)]
  S --> M([Markdown])
  S --> T([Plain text])
  S --> J([JSON])
```

The document structure is a sequence of sections. In Excel one sheet is a section, and in PowerPoint one slide is. A section holds its paragraphs and tables in order, and pictures and embedded media are collected separately so they can be written out as files.

The output is chosen by what it is for.

| Output | What it carries |
|:---|:---|
| Markdown | Headings, lists, tables, inline formatting such as bold and italic, links, footnotes, picture references |
| Plain text | The words alone, with no formatting marks |
| JSON | The whole document structure, with metadata, sections and resources |

A table with merged cells can be written three ways. The default puts a merged cell's content in the column where it starts and leaves the cells it covers empty, so a grouped header stays above its own data. The HTML mode keeps the merge itself, as `rowspan` and `colspan`. The repeat mode writes the content into every cell the merge covers, so each row reads on its own. That mode is for search indexes and other uses that take a table one row at a time.

Some PowerPoint slides carry their meaning in something other than text. The boxes and connectors of a diagram slide have no text of their own to extract. For these there is an optional feature that paints a slide to a PNG image. What it could not paint is counted by kind and returned with the image.

## Three principles

<div class="principles">
<div><b>Structure travels with the words</b>A heading stays a heading, a list stays a list, and a table cell stays in its column. Headings are recognised from the styles set in the document, under both English and Korean style names. Spacing in Korean, Chinese and Japanese text is handled separately.</div>
<div><b>A successful result is the whole document</b>There is no mode that quietly skips a part it could not read. A caller that receives a deck with one slide missing has no way to notice that it is missing. When a part cannot be read, the library returns an error that names what failed, and the caller decides whether to skip the file.</div>
<div><b>The same core wherever it runs</b>The command-line tool, the Rust library, the .NET and Python packages and the WebAssembly package for browsers share one core. In the browser a file is read where it is, without being uploaded to a server.</div>
</div>

## Where it fits

It fits the first step of turning documents into input for a search index or a language model. For that use there are text clean-up presets at several strengths, and the Excel and PowerPoint output can mark where each sheet and slide begins. It is also used to take only the tables out of a document as CSV, or only the pictures as files. A large Excel or PowerPoint file can be read and handed over one section at a time, which bounds peak memory regardless of the file's size.

There are limits to know. An encrypted file is not read, and the library says so. Reading one section at a time is not yet available for Word documents. A painted slide is not a reproduction of what PowerPoint shows. A chart is a plain stand-in redrawn from its data, and no font is bundled, so text is drawn in the system's fonts. PDF and HWP documents belong to the sibling libraries [unpdf](https://github.com/iyulab/unpdf) and [unhwp](https://github.com/iyulab/unhwp).

## Getting started

To try it without installing anything, drop a file on the "Try it in the browser" page in the links. The file is read inside the browser.

The command-line tool is available as an executable for Windows, Linux and macOS from the repository's releases. With Rust installed, one line installs it as well.

```
cargo install undoc-cli
```

Convert a Word document to Markdown and print it.

```
undoc markdown report.docx
```

For a document with two headings, one paragraph and a table in which "Inspection" spans two columns, the output is this.

```
# Quarterly inspection report

All sites were inspected in March.

## Results

| Site | Inspection |  |
| --- | --- | --- |
|  | Date | Result |
| Plant A | 2026-03-02 | Pass |
```

The grouped header "Inspection" stays in the column where it starts and the cell it covers is empty, so "Date" and "Result" sit in their own columns. Add `--table-mode html` to keep the merge itself, or `--table-mode repeat` to make each row read on its own.

Inside a program, use the `undoc` crate in Rust, the `Undoc` package in .NET, the `undoc` package in Python, or `@iyulab/undoc` in the browser. The README has examples for Rust, .NET and the browser.
