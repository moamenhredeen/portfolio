# Design

Posts are set like a technical report: IBM Plex Serif for the text,
Plex Sans for headings, captions and the page furniture, Plex Mono for
code. A heavy rule over the title, the document's facts between
hairlines, a tinted abstract, numbered sections, listings in tinted
boxes. One accent, a dark teal, for links, section numbers and marks.
The styles live in `src/styles/global.css`; the page structure in
`src/layouts/Layout.astro` and `src/layouts/PostLayout.astro`. The
design was chosen from `scratch/blog-designs.html` (design 8).

## Typography

| Role | Font | Notes |
|---|---|---|
| Text | IBM Plex Serif | 18px / 1.62 (16.5px below 600px) |
| Headings, captions, header, footer, tables, demos | IBM Plex Sans | Weight 600 for headings |
| Code | IBM Plex Mono | 14px in listings |

All fonts are self-hosted through Astro's Fonts API (`fonts` in
`astro.config.mjs`, `<Font>` in `Layout.astro`), from the Fontsource
packages; no requests to Google Fonts. Weights 400 and 600 only. D2
diagrams are laid out with the same Plex Sans files and their labels use
the page's font.

## Colour

All colours are CSS custom properties at the top of `global.css`. Dark
mode follows `prefers-color-scheme`, and the theme toggle overrides it via
`data-theme` on `<html>`. Print always uses the light palette.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#ffffff` | `#181b1e` | Page |
| `--fg` | `#1d2125` | `#dde2e6` | Text, the title rule, table rules |
| `--fg-muted` | `#5f6670` | `#959ea8` | Captions, dates, labels |
| `--rule` | `#d9dde1` | `#343a40` | Hairlines, listing borders |
| `--accent` | `#0e5e6f` | `#6cc0d0` | Links, section numbers, abstract edge |
| `--warn` | `#9a4a12` | `#e39a63` | Warning and caution callouts |
| `--code-bg` | `#f6f7f8` | `#1f2428` | Listings |
| `--tint` | `#eef5f6` | `#1b2a2e` | Abstract, callouts, D2 shapes |

Code (`src/plugins/shiki-report.mjs`): keywords in the accent, strings
olive, numbers and literals rust, comments grey italics. D2 diagrams
(`src/plugins/remark-d2.mjs`): thin accent lines, shapes in the tint,
containers open, labels of one size at a regular weight. Charts keep
their colour series.

## Layout

- A quiet header in the sans: the site name, Writing, Work, About,
  RSS, Theme.
- Work (`/work`, data in `src/data/projects.ts`): one register in
  the post list's style, ordered by status (Active, Early, Paused, Done,
  Archived); learning projects are marked as such.
- One 40rem column, centred, at every width.
- Wide figures (`wide`) may grow to 54rem on screens of 1100px and more.
- Every page title sits under a 5px rule.
- Dates read "1 Jun 2025" everywhere (`src/lib/dates.ts`; German month
  names in German posts).
- Code listings never wrap; long lines scroll sideways.
- The writing page (`/blog`) lists all posts, newest first.

## Posts as reports

- Title, then the document facts spread across the column: published,
  topic (the post's folder, named in `src/lib/topics.ts`), reading time
  (from `src/plugins/remark-reading-time.mjs`), and the status if not
  Done.
- Abstract: the post's `abstract` frontmatter field (two or three
  sentences; `code` in backticks is set as code), or its `description`,
  in a tinted box. Keywords from `tags`. German labels for `lang: de`.
- Contents: every post lists its sections after the abstract, numbered
  like the headings.
- Social preview: each post gets a 1200×630 image at `/og/<post>.png`
  in the same style (`src/pages/og/[...slug].png.ts`, satori and
  resvg), linked in the Open Graph and Twitter tags.
- Sections numbered `1.`, `1.1` in the accent (CSS counters); a
  `References` section is not numbered. Headings link to themselves;
  hovering shows a § in the left margin
  (`src/plugins/rehype-heading-links.mjs`).
- Paragraphs ragged-right, a gap between them.
- Footnotes at the end under a hairline, without a heading.
- Footer: previous and next post.

## Authoring conventions

| Element | Syntax | Result |
|---|---|---|
| Figure | `![caption](image.png)` | "Figure N." caption below |
| Wide figure | `![caption](image.png "wide")` | Grows past the column on wide screens |
| D2 diagram | ` ```d2 caption="…" ` | Rendered SVG, numbered as a figure |
| Wide D2 diagram | ` ```d2 wide caption="…" ` | Grows past the column |
| Listing | ` ```ts caption="…" ` | Tinted box, "Listing N." caption |
| Table | `Table: caption` above it | Sans, rules above and below, caption above |
| Chart | `<Chart caption=… options=… />` | Column width (`wide` to grow) |
| Callout | `> [!note]`, `[!tip]`, `[!warning]`, … | Tinted box; warnings in rust |
| Quote | `> text` then `> <cite>Author, *Work*</cite>` | Rule on the left, "— Author" below |

## Nice to have

- **Epigraphs.** A short quote under the title. Plan: an optional
  `epigraph` frontmatter field (`text`, `author`, `source`), rendered
  between the abstract and the body.
