---
id: document-parsers
lang: en
dek: "Three Rust document parsers that extract content from PDF, Word, Excel, PowerPoint and Korean HWP documents with the structure of headings, lists and tables preserved, and convert it to Markdown, plain text or JSON."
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
  - label: "unhwp benchmarks"
    url: "https://github.com/iyulab/unhwp#benchmarks"
  - label: "Try it in the browser: PDF"
    url: "https://iyulab.github.io/unpdf/"
  - label: "Try it in the browser: office documents"
    url: "https://iyulab.github.io/undoc/"
  - label: "Try it in the browser: HWP documents"
    url: "https://iyulab.github.io/unhwp/"
related_tech: [fluxindex]
approved: 2026-12-20
---

Anyone who has copied a table out of a PDF knows how it can arrive: all the numbers are there, and there is no telling which belongs to what. A person can go back and look at the original. If the text went to a search engine or a language model, it will build an answer on it without noticing that anything is wrong.

Before AI can read a company's documents they have to be turned into text, and in the process headings have to stay headings and the cells of a table have to stay in their columns. We have published three libraries that do this: [unpdf](https://github.com/iyulab/unpdf) for PDF, [undoc](https://github.com/iyulab/undoc) for Word, Excel and PowerPoint, and [unhwp](https://github.com/iyulab/unhwp) for HWP, the word-processor format widely used in Korea. All three write Markdown, plain text and JSON.

## A PDF has no headings

Of the three, PDF is the hardest. The format was made to carry the look of a printed page, and all it holds are instructions to put this letter at this position in this size. Nothing says which line is a heading, whether the text continues in the next column, or that these numbers form a table. What a person sees at a glance has to be recovered from coordinates.

How well that works can be measured with [opendataloader-bench](https://github.com/opendataloader-project/opendataloader-bench), a public test of 200 PDFs with correct answers attached. Our library is eighth of 23 engines. Six of the seven ahead of it are results their makers have submitted since September 2026. The benchmark has not merged them yet, so we scored them with the same evaluator and counted them in the ranking. Here it is beside the leader and some widely known tools.

| Engine | Overall | Reading order | Tables | Headings |
|:---|---:|---:|---:|---:|
| lm-kit 2026.9.8 | 0.948 | 0.955 | 0.934 | 0.939 |
| opendataloader-hybrid 2.2.1 | 0.907 | 0.934 | 0.928 | 0.821 |
| unpdf 0.68.0 | 0.906 | 0.930 | 0.878 | 0.849 |
| docling 2.135.0 | 0.891 | 0.905 | 0.925 | 0.830 |
| pymupdf4llm 2.3 | 0.863 | 0.902 | 0.773 | 0.779 |
| markitdown 0.1.10 | 0.589 | 0.844 | 0.273 | 0.000 |

The distance from the leader is mostly in tables and headings. Against widely used tools such as docling, pymupdf4llm and markitdown, our overall score is higher. It uses no AI model and takes 21.7 milliseconds a page on a CPU. Of the engines timed on the same laptop two were faster, and both scored lower overall. This is a public test we have also been running while developing the library, so scores on documents it has never met may differ.

Word and PowerPoint files are easier. Their headings and tables are declared in the file, and the job is to carry them over without losing them. When the same 200 reference documents were made into Word files, undoc scored 0.992, and two widely used converters scored the same: markitdown 0.993 and pandoc 0.992. For cleanly made documents any of them will do.

The difference shows in files people have really made. We compared the three on 92 Word files that the Apache POI project has collected from bug reports and the like. Headings are scored by F1, tables by the share of cells found in their place.

| Tool | Text | Tables | Headings |
|:---|---:|---:|---:|
| undoc 0.33.0 | 0.989 | 1.000 | 0.978 |
| markitdown 0.1.10 | 0.982 | 0.903 | 0.766 |
| pandoc 3.9 | 0.964 | 1.000 | 0.757 |

The lead is largest in recognizing headings. On tables undoc and pandoc are level, and the differences in text are not statistically significant. We wrote the scoring program and have published it. undoc has also had defects found and fixed with these files, so the lead may be smaller on documents it has never met.

HWP is a format that tools from outside Korea seldom handle well. An old binary form and a newer XML form are both in use, and paragraphs are numbered at several levels, as in "1.", "가)" and "①". The numbers are not in the text. The file holds only the rules for numbering, and one has to count by those rules to get the number seen on screen.

The HWP library has been compared with others in [hwp-parser-bench](https://github.com/RionHwang0/hwp-parser-bench), a benchmark made by an outside developer. Nine parsers read 105 government press releases in HWPX. unhwp had the highest share of tables that were exactly right, 99.5%, and the shortest median time, 2 milliseconds a file. Cell by cell, rhwp-python was ahead, 99.8% to 99.3%, and on the text of 93 older HWP files kordoc was, 99.6% to 98.6%. The version measured was unhwp 0.24.2, and the author of the benchmark has also contributed changes to unhwp.

## Three ways to carry over a merged cell

Suppose a cell reading "2024" is merged across four rows of a table. A Markdown table has no merged cells. Write the year in the first row and leave the others empty, and it looks tidy to a person. But if the table is later cut into rows for a search index, the third row holds figures from an unknown year. Write it in all four rows, and each row makes sense by itself while the fact that it was one cell is lost. Keep the merge as HTML, and it is exact, but the text grows longer and whoever reads it has to understand HTML.

No single one of these is right, so all three are available. The answer depends on whether a person will read the result or an index will take it row by row.

## How to say that something could not be read

The worst thing a program like this can do is fail to read a part and hand over a shorter text without a word. The receiver has no way of knowing that something is missing, and later someone is told that no such clause exists.

What the right behaviour is, though, depends on the format. Slightly damaged PDFs are common. Throwing away 300 pages because one is broken would make the library useless, so it reads what it can and lists each thing it lost. HWP is different. The body is divided into a few sections, and to lose one is to lose a large piece of the document. If any section cannot be read, the whole document counts as failed. For Office documents, too, there is no option to skip.

A program that uses all three therefore has to be careful. When the PDF library reports success, the list of losses still has to be checked. With HWP there is no such list, but failure has to be handled. One common behaviour would be more convenient, and it would be the wrong choice for at least one of the formats.

Some documents cannot be read at all. A PDF scanned from paper contains no letters, only pictures. The library says so, and a vision model has to be attached to read it. HWP files saved for distribution have an encrypted body. This is not decrypted, and the notice shown in its place is marked so that nobody mistakes it for the content.

## Trying it

Drop a file on the demo page for [PDF](https://iyulab.github.io/unpdf/), [Office documents](https://iyulab.github.io/undoc/) or [HWP](https://iyulab.github.io/unhwp/) to see the result without installing anything. The file is read inside your browser and goes nowhere else.

For many files there are command-line tools, which leave a folder with the result next to each document. For use in programs there are packages for Rust, .NET, Python and JavaScript. Installation and examples are in the repositories for [PDF](https://github.com/iyulab/unpdf#readme), [Office documents](https://github.com/iyulab/undoc#readme) and [HWP](https://github.com/iyulab/unhwp#readme).
