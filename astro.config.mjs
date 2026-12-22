import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import remarkDirective from 'remark-directive'
import remarkMath from 'remark-math'
import { codeMeta, remarkSite } from './plugins/markdown.mjs'
import { remarkVuePress } from './plugins/vuepress.mjs'
import siteOutputs from './plugins/site-outputs.mjs'

export default defineConfig({
  site: 'https://virtual-ict-lab.github.io',
  // Writes `posts/x.html`, so published URLs keep working
  trailingSlash: 'never',
  build: { format: 'file' },
  publicDir: './static',
  outDir: './build',
  integrations: [react(), mdx(), siteOutputs()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkVuePress, remarkMath, remarkDirective, remarkSite],
      rehypePlugins: [rehypeKatex],
      remarkRehype: { footnoteLabel: '脚注', footnoteBackLabel: '本文へ戻る', footnoteLabelProperties: {} },
      smartypants: false,
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'dracula' },
      transformers: [codeMeta],
    },
  },
})
