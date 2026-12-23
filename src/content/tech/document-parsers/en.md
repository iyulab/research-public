---
id: document-parsers
lang: en
dek: "Three Rust libraries that take the content out of PDF, Word, Excel and PowerPoint, and Korean HWP documents with the structure of headings, lists and tables intact, and write it as Markdown, plain text or JSON."
license: MIT
docs:
  - label: "unpdf (PDF)"
    url: "https://github.com/iyulab/unpdf#readme"
  - label: "undoc (Word, Excel, PowerPoint)"
    url: "https://github.com/iyulab/undoc#readme"
  - label: "unhwp (Korean HWP, HWPX)"
    url: "https://github.com/iyulab/unhwp#readme"
  - label: "unpdf benchmarks"
    url: "https://github.com/iyulab/unpdf/blob/main/docs/BENCHMARKS.md"
  - label: "undoc benchmarks"
    url: "https://github.com/iyulab/undoc/blob/main/docs/BENCHMARKS.md"
  - label: "Try it in the browser: PDF"
    url: "https://iyulab.github.io/unpdf/"
  - label: "Try it in the browser: office documents"
    url: "https://iyulab.github.io/undoc/"
  - label: "Try it in the browser: HWP documents"
    url: "https://iyulab.github.io/unhwp/"
related_tech: [fluxindex]
approved: 2026-12-20
---

A company's knowledge sits in documents. Contracts pile up as PDF, reports as Word and PowerPoint, official notices in Korea as HWP files. A person opens them and reads. For a search engine or a language model they have to be turned into text first, and if headings and tables collapse at that point, every later step works in the dark.

iyulab developed three libraries for that first step. There is one per family of formats, and all three do the same job: they keep track of which line is a heading, which is a list item, and which cell belongs to which column, and write the result as Markdown, plain text or JSON.

## What it solves

Turning a document into text is hard in a different place for each format.

A PDF records only how the page looks. It says at which coordinates each character is drawn, but nothing marks "this is a heading". Reading order, columns and table cells have to be worked out again from the page. Word, Excel and PowerPoint declare their structure in the file, but some of it, merged cells for one, breaks easily on the way out. HWP is the document format in wide use in Korea, and it circulates in both a binary form (HWP) and an XML form (HWPX).

| Library | Formats it reads |
|:---|:---|
| [unpdf](https://github.com/iyulab/unpdf) | PDF 1.0 to 2.0, including encrypted PDFs and recovery of damaged files |
| [undoc](https://github.com/iyulab/undoc) | DOCX, XLSX, PPTX and the 97-2003 binary formats (DOC, XLS, PPT) |
| [unhwp](https://github.com/iyulab/unhwp) | HWP 5.0, HWPX, and HWP 3.x as an optional feature |

## What it does well

**PDF extraction ranks second of 16 engines on a public benchmark.** On [opendataloader-bench](https://github.com/opendataloader-project/opendataloader-bench), a public benchmark of 200 PDFs with ground truth in Markdown, the library for PDF (unpdf 0.56.0) scores 0.905 overall, out of 1. Its heading-structure score is the highest of the engines compared. Measured document by document, the difference from the first-ranked engine is not statistically distinguishable.

| Rank | Engine | Overall | Text in reading order | Table structure | Heading structure |
|---:|:---|---:|---:|---:|---:|
| 1 | opendataloader-hybrid 2.2.1 | 0.907 | 0.934 | 0.928 | 0.821 |
| 2 | **unpdf 0.56.0** | 0.905 | 0.930 | 0.878 | 0.844 |
| 3 | docling 2.135.0 | 0.891 | 0.905 | 0.925 | 0.830 |
| 4 | nutrient 1.0.1 | 0.885 | 0.925 | 0.708 | 0.819 |
| 5 | liteparse 2.15.1 | 0.883 | 0.912 | 0.818 | 0.821 |

**It reaches that quality without a GPU.** Several of the engines compared run vision models on a GPU. This library reads the text layer of the PDF on a CPU, and took 20.5 milliseconds per page on the same test (measured on one 8-thread laptop CPU). There is no PDF engine to install either: it is pure Rust.

**In office documents, the declared structure comes through almost intact.** When the 200 ground-truth documents of the same benchmark were typeset as Word documents and scored with its evaluator, the library for office documents (undoc 0.16.0) scored 0.993 overall (table structure 0.970, heading structure 0.996). That test measures whether the structure a document declares survives extraction, so it cannot be set beside the PDF scores above, where structure has to be worked out from the page.

**HWP documents are read the same way.** The library for HWP carries HWP and HWPX into the same outputs as the other two libraries. It writes paragraph numbers ("1.", "가)", "(1)", "①") counted by the document's own numbering definition, takes out a table nested in a cell as a table of its own, and carries equations. A distribution document, whose body is encrypted, yields only a notice; the library flags that, so the notice is not indexed as if it were the content.

**What was lost is not hidden.** If part of a document cannot be read and the result is quietly shorter, whoever receives it has no way to know. Each of the three libraries prevents that in the way its format calls for. PDF, where partial damage is common, is read as far as it can be, and every kind of loss is counted and reported. An HWP document fails as a whole if even one section cannot be read. For office documents there is no mode that skips at all.

The steps to reproduce the benchmarks, and the full ranking, are in the benchmark documents in the links. These scores are results on public test sets that have also been run while the libraries were developed.

## How it works

The part to look at in the figure below is the "document structure" in the middle. The three libraries read different formats, but they put what they read into a structure of the same shape and produce the same three outputs.

```mermaid Figure 1. A different library reads each format, and what is read goes into a document structure of the same shape. The three outputs come from that structure. A part that could not be read shows up as an error or a report.
flowchart TD
  A([PDF]) --> P1[Works the structure out from the page]
  B([Word, Excel, PowerPoint]) --> P2[Reads the declared structure]
  C([HWP, HWPX]) --> P3[Reads the declared structure]
  P1 --> S[(Document structure: sections, paragraphs, tables, images)]
  P2 --> S
  P3 --> S
  P1 -. what was lost .-> Q([Report or error])
  P2 -.-> Q
  P3 -.-> Q
  S --> M([Markdown])
  S --> T([Plain text])
  S --> J([JSON])
```

Reading PDF is the most work of the three. The library splits a page set in several columns into its columns, leaves the page numbers of headers and footers out of the text, joins the line breaks of Korean, Chinese and Japanese text without a space in the middle of a word, and puts right-to-left scripts such as Arabic and Hebrew in order. It reports a scanned document that has no text layer, and as an optional feature a vision model can be asked to describe images and scanned pages.

A table with merged cells is carried in the same three ways from office and HWP documents: the default, which puts a merged cell's text in its first cell and leaves the cells it covers empty; one that keeps the merge itself as HTML `rowspan` and `colspan`; and one that writes the text in every covered cell, so a single row reads on its own.

The output is chosen by use. Markdown holds headings, lists, tables and inline formatting; plain text holds the words only; JSON holds the whole document structure with its metadata. Images and embedded resources are taken out as files.

## Three principles

<div class="principles">
<div><b>Structure travels with the text</b>A heading stays a heading, a list stays a list, and a table cell stays in its column. Splitting a document into units of meaning, and knowing which item a number belongs to, both need that structure.</div>
<div><b>What success means is set per format</b>The defaults of the three libraries differ on purpose. PDF, where partial damage is common, saves what can be saved and counts what was lost. HWP and office documents, whose sections carry the body, do not succeed with a part missing. Neither way produces a document that quietly got shorter.</div>
<div><b>The same core wherever it is used</b>All three come as a command-line tool, a Rust library, .NET and Python packages, and a WebAssembly package for the browser. The commands and the layout of the output folder are alike too, so the way one is used carries over to the others.</div>
</div>

## Where it fits

It fits the first stage of turning documents into a search index or the input of a language model. For that use there are cleanup presets in several strengths, and a large document can be handed over one page or section at a time, which bounds memory use. It is also used to take only the tables out as CSV, or only the images as files.

There are limits to know. For PDF the text layer is read, so the text of a scanned document with no text layer needs a vision model attached. The encrypted body of an HWP distribution document is not decrypted. The three libraries have different error-handling defaults, so a program that drives all three should not assume a shared one.

## Getting started

To try it without installing anything, drop a file on a library's playground page. The file is read inside the browser. The three "Try it in the browser" entries in the documentation links are those pages.

The command-line tools come as executables for Windows, Linux and macOS in each repository's releases, or install with one line if Rust is present.

```
cargo install unpdf-cli
cargo install undoc-cli
cargo install unhwp-cli
```

The command that turns one document into Markdown has the same shape for all three. A result folder appears next to the document, holding the Markdown file and a folder of images.

```
unpdf contract.pdf
undoc report.docx
unhwp notice.hwp
```

Inside a program, use the packages below.

| | Rust | .NET | Python | JavaScript |
|:---|:---|:---|:---|:---|
| PDF | `unpdf` | `Unpdf` | `unpdf-markdown` | `@iyulab/unpdf` |
| Office documents | `undoc` | `Undoc` | `undoc` | `@iyulab/undoc` |
| HWP documents | `unhwp` | `Unhwp` | `unhwp` | `@iyulab/unhwp` |
