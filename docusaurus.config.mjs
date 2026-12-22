import { themes } from 'prism-react-renderer'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'
import legacyUrls from './plugins/legacy-urls.mjs'

const markdownPlugins = { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }

export default {
  title: 'Virtual ICT Lab',
  tagline: 'バーチャルICTラボ',
  url: 'https://virtual-ict-lab.github.io',
  baseUrl: '/',
  // Writes `posts/x.html`, so the URLs of the VuePress site keep working
  trailingSlash: false,
  favicon: 'icons/icon-192.png',
  i18n: { defaultLocale: 'ja', locales: ['ja'] },
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  // `.md` is plain Markdown, `.mdx` can use React components
  markdown: {
    format: 'detect',
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'throw' },
    remarkRehypeOptions: { footnoteLabel: '脚注', footnoteBackLabel: '本文へ戻る' },
  },

  presets: [
    [
      'classic',
      {
        docs: false,
        blog: {
          routeBasePath: 'posts',
          blogTitle: '記事一覧',
          blogDescription: 'Virtual ICT Labの記事一覧',
          blogSidebarCount: 'ALL',
          blogSidebarTitle: 'すべての記事',
          showReadingTime: true,
          showLastUpdateTime: true,
          onUntruncatedBlogPosts: 'throw',
          feedOptions: { type: 'all', title: 'Virtual ICT Lab' },
          ...markdownPlugins,
        },
        pages: markdownPlugins,
        theme: { customCss: './src/css/custom.css' },
        sitemap: { ignorePatterns: ['/posts/template'] },
      },
    ],
  ],

  plugins: [legacyUrls],
  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      { language: ['ja', 'en'], indexDocs: false, blogRouteBasePath: 'posts', hashed: true },
    ],
  ],


  themeConfig: {
    image: 'icons/icon-512.png',
    navbar: {
      title: 'Virtual ICT Lab',
      logo: { src: 'icons/icon.svg', alt: 'Virtual ICT Lab' },
      items: [
        { to: '/posts', label: '記事', position: 'left' },
        { to: '/posts/tags', label: 'タグ', position: 'left' },
        { to: '/posts/authors', label: '執筆者', position: 'left' },
        { to: '/posts/archive', label: 'タイムライン', position: 'left' },
        { to: '/about', label: 'このサイトについて', position: 'right' },
      ],
    },
    footer: { copyright: '©︎ 2026 vICT (Virtual ICT Lab), All rights reserved.' },
    prism: {
      theme: themes.github,
      darkTheme: themes.dracula,
      additionalLanguages: ['bash', 'rust', 'toml'],
    },
  },
}
