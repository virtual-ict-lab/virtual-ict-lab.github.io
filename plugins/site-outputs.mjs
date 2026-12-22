import { access, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Feed } from 'feed'
import * as pagefind from 'pagefind'

const SITE = 'https://virtual-ict-lab.github.io'

// Everything derived from the built pages: feeds, sitemap, redirects for the
// VuePress URLs, the link check and the search index
export default function siteOutputs() {
  return {
    name: 'site-outputs',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir)
        const files = (await readdir(out, { recursive: true })).map((file) => file.split(path.sep).join('/'))
        const pages = new Map()
        for (const file of files.filter((file) => file.endsWith('.html')))
          pages.set(file, await readFile(path.join(out, file), 'utf8'))

        await checkLinks(out, pages)
        await writeFeeds(out, pages)
        await writeSitemap(out, pages)
        await writeRedirects(out, pages)

        const { index } = await pagefind.createIndex()
        await index.addDirectory({ path: out })
        await index.writeFiles({ outputPath: path.join(out, 'pagefind') })
        await pagefind.close()
      },
    },
  }
}

const exists = (file) => access(file).then(() => true, () => false)

async function checkLinks(out, pages) {
  const broken = []
  for (const [file, html] of pages) {
    // Code samples are escaped, so only real attributes match
    for (const [, url] of html.matchAll(/<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
      const { origin, pathname } = new URL(url, `${SITE}/${file}`)
      if (origin !== SITE) continue
      const target = path.join(out, decodeURIComponent(pathname))
      // Redirects and feeds are written after this check
      if (/^\/(rss\.xml|atom\.xml|feed\.json|posts\/(rss\.xml|atom\.xml|feed\.json))$/.test(pathname)) continue
      const found =
        pathname === '/' ||
        (path.extname(target) && (await exists(target))) ||
        (await exists(`${target}.html`))
      if (!found) broken.push(`${file}: ${url}`)
    }
  }
  if (broken.length) throw new Error(`Broken links:\n${broken.join('\n')}`)
}

async function writeFeeds(out, pages) {
  const posts = []
  for (const html of pages.values()) {
    const meta = html.match(/<script type="application\/json" id="post-meta">(.*?)<\/script>/s)
    if (!meta) continue
    const content = html.match(/<post-body[^>]*>(.*)<\/post-body>/s)[1]
    posts.push({ ...JSON.parse(meta[1]), content: content.replace(/(href|src)="\//g, `$1="${SITE}/`) })
  }
  // Same order as getPosts(), whatever order the runtime lists the files in
  posts.sort((a, b) => b.date.localeCompare(a.date) || b.url.localeCompare(a.url))

  const feed = new Feed({
    id: `${SITE}/posts`,
    link: `${SITE}/posts`,
    title: 'Virtual ICT Lab',
    description: 'Virtual ICT Labの記事一覧',
    language: 'ja',
    copyright: '©︎ 2026 vICT (Virtual ICT Lab), All rights reserved.',
    updated: posts.length ? new Date(posts[0].date) : undefined,
  })
  for (const post of posts)
    feed.addItem({
      id: SITE + post.url,
      link: SITE + post.url,
      title: post.title,
      date: new Date(post.date),
      description: post.description,
      content: post.content,
      author: post.authors.map((name) => ({ name })),
      category: post.tags.map((name) => ({ name })),
    })

  await mkdir(path.join(out, 'posts'), { recursive: true })
  for (const [name, body] of [['rss.xml', feed.rss2()], ['atom.xml', feed.atom1()], ['feed.json', feed.json1()]]) {
    await writeFile(path.join(out, 'posts', name), body)
    await copyFile(path.join(out, 'posts', name), path.join(out, name))
  }
}

async function writeSitemap(out, pages) {
  const urls = [...pages]
    .filter(([file, html]) => file !== '404.html' && !html.includes('name="robots" content="noindex"'))
    .map(([file]) => encodeURI(`${SITE}/${file.replace(/\.html$/, '').replace(/^index$/, '')}`))
    .sort()
  await writeFile(
    path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join('')}</urlset>`,
  )
}

async function writeRedirects(out, pages) {
  const redirect = async (from, to) => {
    const url = encodeURI(to)
    await mkdir(path.join(out, from), { recursive: true })
    await writeFile(
      path.join(out, from, 'index.html'),
      `<!DOCTYPE html><meta charset="utf-8"><title>Redirecting</title><meta name="robots" content="noindex"><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${url}"><a href="${url}">${url}</a>`,
    )
  }
  await redirect('article', '/posts')
  await redirect('tag', '/posts/tags')
  await redirect('timeline', '/posts/archive')
  for (const file of pages.keys()) {
    const name = file.match(/^posts\/tags\/(.+)\.html$/)?.[1]
    if (name) await redirect(`tag/${name}`, `/posts/tags/${name}`)
  }
}
