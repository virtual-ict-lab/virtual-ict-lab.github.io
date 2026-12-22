# Working in this repository

A Japanese blog built with Astro 7, React and Tailwind CSS 4, deployed to GitHub Pages.

## Layout

- `blog/` — articles; `.md` is plain Markdown, `.mdx` may use components. Authors are in `blog/authors.yml`
- `src/pages/` — routes; `src/layouts/` — page frames; `src/lib/posts.ts` — post loading and validation
- `src/components/` — `.astro` for static parts, React `.jsx` for interactive ones. Components usable in `.mdx` are passed to `<Content>` in `src/pages/posts/[...slug].astro`
- `src/scripts/content.ts` — tabs, code copy button, heading links, Mermaid
- `static/` — images and other files served as they are
- `astro.config.mjs` — site configuration
- `plugins/markdown.mjs` — admonitions, code block meta, links between posts
- `plugins/site-outputs.mjs` — after the build: link check, feeds, sitemap, redirects for the former VuePress URLs, search index

## Commands

Bun 1.5.0 installs and builds, as in CI; `start` and `serve` run on Node.js 22 (22.23.4 or newer): `bun install --frozen-lockfile`, `bun run start`, `bun run build`, `bun run serve`. Commit `bun.lock` with dependency changes. There are no tests; the build is the check, and fails on broken links. Search only works on a built site.

## Rules

- Pages must read without JavaScript, and motion goes inside the `prefers-reduced-motion: no-preference` block of `src/styles/global.css`
- Keep post URLs stable (`build.format: 'file'`, `posts/<path under blog>`)
- Every post needs `date`, `authors` and a truncate marker
- `static/service-worker.js` removes the old VuePress service worker from visitors' browsers; keep it for now
