# Design

The site is modelled on [Crafting Interpreters](https://craftinginterpreters.com/)
(Robert Nystrom's web book): a calm, book-like reading layout. Posts are
treated as chapters. The styles live in `src/styles/global.css`; the page
structure in `src/layouts/Layout.astro` and `src/layouts/PostLayout.astro`.

## Typography

| Role | Font | Notes |
|---|---|---|
| Body text, headings | Crimson Text | 16px / 24px baseline (15px / 22px below 580px) |
| Navigation, labels, meta | Source Sans 3 | Uppercase + 1px letter-spacing for small labels |
| Code | Source Code Pro | 13px / 20px in blocks |

All fonts are self-hosted through Astro's Fonts API (`fonts` in
`astro.config.mjs`, `<Font>` in `Layout.astro`), using the Latin files from
the Fontsource packages; no requests to Google Fonts. `font-display:
fallback` plus preloading means cached fonts are used from the first frame
(no flash of a fallback font), and the generated fallbacks are
metric-adjusted. D2 diagrams embed their own Iosevka subset
(`src/plugins/d2-fonts`).

## Colour

Light palette taken from Crafting Interpreters; the dark palette is our own,
derived from the sidebar slate. All colours are CSS custom properties at the
top of `global.css` (`--bg`, `--fg`, `--link`, `--nav-bg`, …). Dark mode
follows `prefers-color-scheme`, and the theme toggle overrides it via
`data-theme` on `<html>`. Print always uses the light palette.

| Token | Light | Use |
|---|---|---|
| `--fg` | `#222222` | Body text |
| `--link` | `#1481b8` | Links |
| `--accent-soft` | `#7aa0b8` | Dates, citations, footer |
| `--rule` | `#dee9ed` | Hairlines, link hover underline |
| `--code-bg` | `#faf8f5` | Code blocks, demos |
| `--nav-bg` | `#29313d` | Sidebar / top bar |

## Layout

- **≥ 1344px:** fixed dark sidebar (336px) on the left; 576px text column.
  The column's right margin (to 912px) stays empty except for wide figures.
- **< 1344px:** dark top bar (site name, ← → to neighbouring posts, site
  links); centred 576px column.
- **≤ 630px / ≤ 580px:** narrower page padding, then smaller type.

## Posts as chapters

- Each post gets a number in publication order, oldest = 1
  (`src/lib/posts.ts`). Shown large and faint beside the title.
- Top-level sections are numbered `N . 1`, subsections `N . 1 . 1`
  (CSS counters).
- Headings link to themselves; hovering shows a § in the left margin
  (`src/plugins/rehype-heading-links.mjs`).
- The sidebar lists the post's sections and Previous / Blog / Next links;
  the footer links the next post.
- Comments are disabled for now (see `PostLayout.astro`).

## Authoring conventions

| Element | Syntax | Result |
|---|---|---|
| Figure | `![caption](image.png)` | Numbered "Figure N." with caption |
| Wide figure | `![caption](image.png "wide")` | Spans column + right margin on wide screens |
| D2 diagram | ` ```d2 caption="…" ` | Rendered SVG, numbered as a figure |
| Wide D2 diagram | ` ```d2 wide caption="…" ` | Spans column + right margin |
| Chart | `<Chart caption=… options=… />` | Column width |
| Wide chart | `<Chart wide … />` | Spans column + right margin |
| Callout box | `> [!note]`, `[!tip]`, `[!warning]`, … | Tinted box in the book's style |
| Quote | `> text` then `> <cite>Author, *Work*</cite>` | Large blue italic quote; right-aligned author with a pale "— " added automatically |

Wide is opt-in, as in the book (roughly one wide image per chapter, for
dense diagrams). Everything else stays in the column.

## Deliberate deviations from Crafting Interpreters

- No side notes (asides); footnotes stay at the bottom.
- Inline code may wrap (the book never breaks it, which overflows on phones).
- Taller heading line-heights, so wrapped headings don't overlap.
- Top bar instead of the book's floating menu between 960px and 1344px.
- Additions the book doesn't have: dark mode, post meta line (date · tags).

## Known gaps

- Section list is unreachable below 1344px (the book has a collapsible menu).
- "References" is numbered like a section; the book sets such endings apart,
  unnumbered, after a divider in the sidebar.

## Nice to have

- **Epigraphs.** The book opens every chapter with a short quote under the
  title (blue italic, large pale quotation marks, right-aligned
  "— Author, *Work*"). Plan: an optional `epigraph` frontmatter field
  (`text`, `author`, `source`), rendered between the title and the body.
  Only use it when a fitting quote comes naturally; verify attributions.
  Candidates: Java Date Time API — Douglas Adams, *The Hitchhiker's Guide to
  the Galaxy* ("Time is an illusion. Lunchtime doubly so."); Timing
  Strategies — Ray Cummings, *The Girl in the Golden Atom* ("Time is what
  keeps everything from happening at once.").
- **Contents page.** Group the blog index into parts (by topic folder) with
  roman numerals, two columns on wide screens, like the book's table of
  contents.
- **Typographic details.** Non-breaking em dashes; side borders on code
  blocks in print.
