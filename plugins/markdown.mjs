import path from 'node:path'

const LABELS = { note: '備考', tip: 'ヒント', info: '備考', warning: '注意', danger: '危険' }
const BLOG = path.resolve('blog')

export function remarkSite() {
  return (tree, file) => {
    const inBlog = file.path?.startsWith(BLOG + path.sep)
    // The post layout prints the title itself
    if (inBlog) {
      const title = tree.children.findIndex((node) => node.type === 'heading' && node.depth === 1)
      if (title !== -1) tree.children.splice(title, 1)
    }

    const walk = (node) => {
      if (node.type === 'containerDirective' && node.name in LABELS) {
        const label = node.children[0]?.data?.directiveLabel ? node.children.shift().children : null
        node.data = { hName: 'aside', hProperties: { className: ['admonition', `admonition-${node.name}`] } }
        node.children.unshift({
          type: 'paragraph',
          data: { hProperties: { className: ['admonition-title'] } },
          children: label ?? [{ type: 'text', value: LABELS[node.name] }],
        })
      } else if (node.type === 'textDirective' || node.type === 'leafDirective') {
        // `a:b` in prose is not a directive: put the source text back
        const { start, end } = node.position
        const text = { type: 'text', value: String(file.value).slice(start.offset, end.offset) }
        Object.assign(node, node.type === 'textDirective' ? text : { type: 'paragraph', children: [text] })
        return
      }
      // `./other.md` points at the other post's page
      if (node.type === 'link' && inBlog && /^\.{1,2}\/[^#]*\.mdx?(#.*)?$/.test(node.url)) {
        const [target, hash] = node.url.split('#')
        const id = path.relative(BLOG, path.resolve(path.dirname(file.path), target)).replace(/\.mdx?$/, '')
        node.url = `/posts/${id}${hash ? `#${hash}` : ''}`
      }
      node.children?.forEach(walk)
    }
    walk(tree)
  }
}

// ```rust title="main.rs" {2} showLineNumbers
export const codeMeta = {
  name: 'code-meta',
  pre(node) {
    const meta = this.options.meta?.__raw ?? ''
    const title = meta.match(/title="([^"]*)"/)?.[1]
    if (title) node.properties['data-title'] = title
    if (/\bshowLineNumbers\b/.test(meta)) this.addClassToHast(node, 'line-numbers')
  },
  line(node, number) {
    const ranges = this.options.meta?.__raw?.match(/\{([\d,\s-]+)\}/)?.[1].split(',') ?? []
    const marked = ranges.some((range) => {
      const [from, to = from] = range.split('-').map(Number)
      return number >= from && number <= to
    })
    if (marked) this.addClassToHast(node, 'highlighted')
  },
}
