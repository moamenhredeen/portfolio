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
import rehypeLeadIn from './src/plugins/rehype-lead-in.mjs';
import rehypeTableCaptions from './src/plugins/rehype-table-captions.mjs';
import rehypeCitation from 'rehype-citation';
import rehypeLinkifyBib from './src/plugins/rehype-linkify-bib.mjs';
import transformerListingCaption from './src/plugins/shiki-listing-caption.mjs';
import craftingLight from './src/plugins/shiki-crafting-light.mjs';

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
      {
          provider: fontProviders.local(),
          name: 'Crimson Text',
          cssVariable: '--font-serif',
          fallbacks: ['Georgia', 'serif'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: 400, style: 'normal', src: [fontsource('@fontsource/crimson-text', 'crimson-text-latin-400-normal')] },
                  { weight: 400, style: 'italic', src: [fontsource('@fontsource/crimson-text', 'crimson-text-latin-400-italic')] },
                  { weight: 600, style: 'normal', src: [fontsource('@fontsource/crimson-text', 'crimson-text-latin-600-normal')] },
                  { weight: 600, style: 'italic', src: [fontsource('@fontsource/crimson-text', 'crimson-text-latin-600-italic')] },
                  { weight: 700, style: 'normal', src: [fontsource('@fontsource/crimson-text', 'crimson-text-latin-700-normal')] },
              ],
          },
      },
      {
          provider: fontProviders.local(),
          name: 'Source Sans 3',
          cssVariable: '--font-sans',
          fallbacks: ['Segoe UI', 'Arial', 'sans-serif'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: '200 900', style: 'normal', src: [fontsource('@fontsource-variable/source-sans-3', 'source-sans-3-latin-wght-normal')] },
              ],
          },
      },
      {
          provider: fontProviders.local(),
          name: 'Source Code Pro',
          cssVariable: '--font-mono',
          fallbacks: ['Consolas', 'Menlo', 'monospace'],
          display: 'fallback',
          options: {
              variants: [
                  { weight: '200 900', style: 'normal', src: [fontsource('@fontsource-variable/source-code-pro', 'source-code-pro-latin-wght-normal')] },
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
          light: craftingLight,
          dark: 'gruvbox-dark-hard',
        },
        transformers: [transformerListingCaption()],
      },
      // The remark/rehype pipeline. Astro's default processor (satteri)
      // does not run these plugins, so unified is selected explicitly.
      processor: unified({
          remarkPlugins: [
              remarkD2,
              remarkGithubAlerts,
              remarkDemoteHeadings,
              remarkMath,
          ],
          rehypePlugins: [
              rehypeLeadIn,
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
