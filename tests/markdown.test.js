import { expect, test } from 'bun:test'
import path from 'node:path'
import { codeMeta, remarkSite } from '../plugins/markdown.mjs'

const run = (children, { file = 'blog/a/post.md', value = '' } = {}) => {
  const tree = { type: 'root', children }
  remarkSite()(tree, { path: path.resolve(file), value })
  return tree.children
}
const text = (value) => ({ type: 'text', value })

test('links between posts point at their pages', () => {
  const link = (url) => ({ type: 'link', url, children: [] })
  const urls = run([link('./other.md#見出し'), link('../b/x.mdx'), link('https://example.com/a.md')]).map((n) => n.url)
  expect(urls).toEqual(['/posts/a/other#見出し', '/posts/b/x', 'https://example.com/a.md'])
})

test('an admonition gets its default title', () => {
  const [aside] = run([{ type: 'containerDirective', name: 'warning', children: [] }])
  expect(aside.data.hName).toBe('aside')
  expect(aside.children[0].children).toEqual([text('注意')])
})

test('`a:b` in prose stays as written', () => {
  const directive = { type: 'textDirective', name: 'b', position: { start: { offset: 1 }, end: { offset: 3 } } }
  const [paragraph] = run([{ type: 'paragraph', children: [text('a'), directive] }], { value: 'a:b' })
  expect(paragraph.children[1]).toMatchObject(text(':b'))
})

test('code meta marks the listed lines', () => {
  const marked = []
  const context = { options: { meta: { __raw: 'title="main.rs" {1,3-4}' } }, addClassToHast: (node) => marked.push(node) }
  for (const line of [1, 2, 3, 4, 5]) codeMeta.line.call(context, line, line)
  const pre = { properties: {} }
  codeMeta.pre.call(context, pre)
  expect(marked).toEqual([1, 3, 4])
  expect(pre.properties['data-title']).toBe('main.rs')
})
