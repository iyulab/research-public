# research.iyulab.com

Source of the iyulab research site: research articles, explanations of published technical reports and papers, patents, and published technology, in Korean and English.

- Site code: MIT (`LICENSE`)
- Content under `src/content/`: CC BY 4.0 (`LICENSE-CONTENT`)
- The iyulab name and logo (`public/brand/`) are trademarks of iyulab and are not covered by either license.

Each research page links to its original source (DOI, patent publication or public repository) where one exists.

## Build

Requires Node.js 22.23.4 or later.

```sh
npm install
npm run dev            # local development server
npm run build          # public build into dist/ — only entries with an `approved` date
npm run build:preview  # preview build into dist-preview/ — all entries, marked, noindex
```

## Check

```sh
npm run check   # type check of the views, components and scripts
```

The public deploy runs it before building.

```sh
npm test        # rules for reading an article aloud
node scripts/check-listen.mjs http://127.0.0.1:8787   # the Listen button of a running copy
```

"Listen" uses the speech synthesis built into the browser, so there is no audio file and no service to pay for. It takes a voice installed on the device, and one of the browser's online voices only when the device has none. The rules are in `src/lib/speech.mjs`, the controls in `src/lib/listen.ts`.

```sh
scripts/check-site.sh                        # pages and links of the public site
scripts/check-site.sh http://127.0.0.1:8787  # the same for a local copy
```

It reads the sitemap, requests every page and every link found on them, and exits non-zero when one does not answer.

```sh
node scripts/check-narrow.mjs                          # every page of the public site at 360px
node scripts/check-narrow.mjs http://127.0.0.1:8787 320
```

It opens every page in the sitemap at a narrow width with the Chrome installed on the machine, and fails when a page scrolls sideways or when a registration number or a date wraps in the middle.

```sh
scripts/check-text.sh   # committed text and unpushed commit messages
```

It fails when the text names something a reader outside cannot look up, such as a ticket id or an absolute local path. The rules come from a shared scanner fetched at a pinned commit; a file of extra patterns can be named in `TEXT_PATTERNS_FILE`. The public deploy runs it first.

## Content

- `src/content/research/<slug>/<lang>.md` — one research page per question, one file per language (`ko`, `en`). The frontmatter schema is in `src/content.config.ts`.
- `src/content/tech.json`, `src/content/patents.json` — published technology and registered patents.
- `src/content/tech/<id>/<lang>.md` — an optional explainer page for a technology in `tech.json`, with its own `approved` date. Without a visible page, the technology links to its repository.
- `src/lib/figures.mjs` — figures a reader can move (a `figure` fence names one). The build draws the first state; `figures-live.mjs` adds the handles.
- `public/figures/<slug>/` — image figures, if any. Figures taken from a source keep its license in the caption.

A page carries a publication date and an update date. When a change would make someone who relied on the earlier text wrong, add an entry to `updates`. A retracted page stays online with `retracted` set.

## For search engines and language models

`/sitemap.xml`, `/llms.txt`, `/llms-full.txt` and `/en/llms-full.txt` are built from the pages themselves (`src/lib/site-pages.ts`). A page's date is the day its source file last changed in the commit history, so build from a full clone.

`/index.json` lists every published entry for other sites to read, also from a browser (`Access-Control-Allow-Origin: *`): `areas` in the order of the site, each with its number of `patents`; `posts` with `kind` (`research` or `technology`), `title`, `summary`, `date`, `area` (the name of one of `areas`), `url` and, for research, `doi`; and `patents`. Text is Korean, with the English under `en`.

The `<key>.txt` file in `public/` is the site's public [IndexNow](https://www.indexnow.org/) key.

## Deploy

The site is built locally and uploaded as static assets to Cloudflare (no server code).

```sh
scripts/deploy.sh preview   # all entries, marked as not approved; served behind access control
scripts/deploy.sh public    # approved entries only; requires a clean working tree
```
