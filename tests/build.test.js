// Checks the built site: run `bun run build` first
import { expect, test } from 'bun:test'

const read = (file) => Bun.file(`build/${file}`).text()
const posts = [...new Bun.Glob('**/*.{md,mdx}').scanSync('blog')]
  .filter((file) => !file.startsWith('mothue/draft/'))
  .map((file) => `posts/${file.replace(/\.mdx?$/, '')}`)

test('every post keeps its URL and reads without JavaScript', async () => {
  expect(posts.length).toBeGreaterThan(0)
  for (const post of posts) {
    const html = await read(`${post}.html`)
    expect(html).toContain('<h1')
    expect(html).toMatch(/<post-body[^>]*>[\s\S]*<p[\s>][\s\S]*<\/post-body>/)
  }
})

test('feeds and sitemap list every post, newest first', async () => {
  const { items } = JSON.parse(await read('feed.json'))
  const sitemap = await read('sitemap.xml')
  expect(items.map((item) => decodeURI(new URL(item.url).pathname.slice(1))).sort()).toEqual([...posts].sort())
  const order = items.map((item) => `${item.date_modified} ${item.url}`)
  expect(order).toEqual([...order].sort().reverse())
  // The template is kept out of search engines
  for (const post of posts.filter((post) => post !== 'posts/template'))
    expect(sitemap).toContain(`/${encodeURI(post)}</loc>`)
})

test('former VuePress URLs redirect', async () => {
  for (const [from, to] of [['article', '/posts'], ['tag', '/posts/tags'], ['timeline', '/posts/archive']])
    expect(await read(`${from}/index.html`)).toContain(`url=${to}"`)
})
