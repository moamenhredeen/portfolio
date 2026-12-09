// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import remarkGithubAlerts from 'remark-github-alerts'
import vue from '@astrojs/vue';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import remarkMath from 'remark-math';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import rehypeHeadingLinks from './src/plugins/rehype-heading-links.mjs';
import rehypeKatex from 'rehype-katex';
import remarkDemoteHeadings from './src/plugins/remark-demote-headings.mjs';
import remarkD2 from './src/plugins/remark-d2.mjs';
import rehypeFigures from './src/plugins/rehype-figures.mjs';
import rehypeTableCaptions from './src/plugins/rehype-table-captions.mjs';
import rehypeCitation from 'rehype-citation';
import rehypeLinkifyBib from './src/plugins/rehype-linkify-bib.mjs';
import transformerListingCaption from './src/plugins/shiki-listing-caption.mjs';
import { reportLight, reportDark } from './src/plugins/shiki-report.mjs';
import remarkReadingTime from './src/plugins/remark-reading-time.mjs';

/**
 * Latin font files from the installed Fontsource packages.
 * @param {string} pkg
 * @param {string} file
 */
const fontsource = (pkg, file) => `./node_modules/${pkg}/files/${file}.woff2`;

// https://astro.build/config
export default defineConfig({
  // Self-hosted fonts (see <Font> in Layout.astro). `fallback` hides text
  // for up to 100ms while a font loads, which covers fonts from the cache,
  // instead of painting a fallback first and swapping. The generated
  // fallbacks are metric-adjusted, so a late font does not shift the text.
  fonts: [
      // IBM Plex: Serif for the text, Sans for headings, captions and the
      // page furniture, Mono for code.  One family, three voices, as in a
      // technical report.
      {
          provider: fontProviders.local(),
          name: 'IBM Plex Serif',
          cssVariable: '--font-serif',
          fallbacks: ['Georgia', 'serif'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: 400, style: 'normal', src: [fontsource('@fontsource/ibm-plex-serif', 'ibm-plex-serif-latin-400-normal')] },
                  { weight: 400, style: 'italic', src: [fontsource('@fontsource/ibm-plex-serif', 'ibm-plex-serif-latin-400-italic')] },
                  { weight: 600, style: 'normal', src: [fontsource('@fontsource/ibm-plex-serif', 'ibm-plex-serif-latin-600-normal')] },
                  { weight: 600, style: 'italic', src: [fontsource('@fontsource/ibm-plex-serif', 'ibm-plex-serif-latin-600-italic')] },
              ],
          },
      },
      {
          provider: fontProviders.local(),
          name: 'IBM Plex Sans',
          cssVariable: '--font-sans',
          fallbacks: ['Segoe UI', 'Arial', 'sans-serif'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: 400, style: 'normal', src: [fontsource('@fontsource/ibm-plex-sans', 'ibm-plex-sans-latin-400-normal')] },
                  { weight: 400, style: 'italic', src: [fontsource('@fontsource/ibm-plex-sans', 'ibm-plex-sans-latin-400-italic')] },
                  { weight: 600, style: 'normal', src: [fontsource('@fontsource/ibm-plex-sans', 'ibm-plex-sans-latin-600-normal')] },
              ],
          },
      },
      {
          provider: fontProviders.local(),
          name: 'IBM Plex Mono',
          cssVariable: '--font-mono',
          fallbacks: ['Consolas', 'Menlo', 'monospace'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: 400, style: 'normal', src: [fontsource('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal')] },
                  { weight: 400, style: 'italic', src: [fontsource('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-italic')] },
                  { weight: 600, style: 'normal', src: [fontsource('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-600-normal')] },
              ],
          },
      },
  ],
  site: 'https://moamenhredeen.me',
  // Fetch a page when a link is hovered or focused, so it is usually
  // ready by the time it is clicked.
  prefetch: {
      prefetchAll: true,
      defaultStrategy: 'hover',
  },
  markdown: {
      shikiConfig: {
        // Dual themes: each token carries a light colour inline and its dark
        // colour in a `--shiki-dark` custom property. The dark palette is
        // activated by CSS in `global.css` (screen-only, so print stays light).
        themes: {
          light: reportLight,
          dark: reportDark,
        },
        transformers: [transformerListingCaption()],
      },
      // The remark/rehype pipeline. Astro's default processor (satteri)
      // does not run these plugins, so unified is selected explicitly.
      processor: unified({
          remarkPlugins: [
              remarkReadingTime,
              remarkD2,
              remarkGithubAlerts,
              remarkDemoteHeadings,
              remarkMath,
          ],
          rehypePlugins: [
              rehypeFigures,
              rehypeTableCaptions,
              rehypeKatex,
              [rehypeCitation, {
                  // Shared BibTeX database; only cited keys are rendered.
                  bibliography: 'references.bib',
                  // Numeric, LaTeX-like citations ([1], [2]) listed in citation order.
                  csl: 'vancouver',
                  // Hyperlink each [n] marker to its bibliography entry.
                  linkCitations: true,
              }],
              rehypeLinkifyBib,
              // Astro assigns heading ids after these plugins; run its id
              // step first so the headings can link to themselves.
              rehypeHeadingIds,
              rehypeHeadingLinks,
          ],
          remarkRehype: {
              footnoteLabel: 'Notes',
              footnoteBackLabel: 'Back to reference {1}',
          },
      }),
    },

  integrations: [vue(), mdx(), sitemap()],
});
