# Working in this repository

A Japanese blog built with Docusaurus 3 (classic preset, blog only) and deployed to GitHub Pages.

## Layout

- `blog/` — articles; `.md` is plain Markdown, `.mdx` may use React. Authors are in `blog/authors.yml`
- `src/pages/` — home, about, contribution guide
- `src/components/`, `src/theme/MDXComponents.js` — components usable in `.mdx`
- `static/` — images and other files served as they are
- `docusaurus.config.mjs` — site configuration
- `plugins/legacy-urls.mjs` — redirects and feed copies for the URLs of the former VuePress site, and `noindex` for the template
- `plugins/link-card.mjs` — a line that is only a URL becomes a preview card, fetched at build time

## Commands

Bun 1.5.0 installs and Node.js 22 runs, as in CI: `bun install --frozen-lockfile`, `bun run start`, `bun run build`, `bun run serve`. Commit `bun.lock` with dependency changes. There are no tests; the build is the check, and fails on broken links.

## Rules

- Keep post URLs stable (`trailingSlash: false`, `posts/<path under blog>`)
- Every post needs `date`, `authors` and a truncate marker
- `static/service-worker.js` removes the old VuePress service worker from visitors' browsers; keep it for now
