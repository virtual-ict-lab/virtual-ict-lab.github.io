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
- `plugins/vuepress.mjs` — VuePress syntax in `.md` posts, converted at build time so older posts stay as written; their `author` and `tag` keys are accepted too
- `plugins/site-outputs.mjs` — after the build: link check, feeds, sitemap, redirects for the former VuePress URLs, search index

## Commands

Bun 1.5.0 installs and runs everything, as in CI; Node.js and npm are not needed: `bun install --frozen-lockfile`, `bun run start`, `bun run build`, `bun run serve`. Commit `bun.lock` with dependency changes. `bun run check` installs, builds and tests, as CI does; run it before pushing. The build fails on broken links; the tests in `tests/` read the built site. Search only works on a built site.

## Rules

- Pages must read without JavaScript, and motion goes inside the `prefers-reduced-motion: no-preference` block of `src/styles/global.css`
- Keep post URLs stable (`build.format: 'file'`, `posts/<path under blog>`)
- Every post needs `date` and `authors`; the truncate marker is optional
- `static/service-worker.js` removes the old VuePress service worker from visitors' browsers; keep it for now
