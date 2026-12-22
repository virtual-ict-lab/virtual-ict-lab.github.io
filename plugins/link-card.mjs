// A paragraph that is only a bare URL becomes a preview card, made at build
// time from the page's Open Graph tags. Anything that fails stays a plain link
const cache = new Map()

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (text) =>
  text.replace(/&(#x?[\da-f]+|\w+);/gi, (all, name) => {
    if (name[0] !== '#') return entities[name] ?? all
    const code = Number(name[1] === 'x' || name[1] === 'X' ? `0${name.slice(1)}` : name.slice(1))
    return code <= 0x10ffff ? String.fromCodePoint(code) : all
  })

export function parsePreview(html, url) {
  const meta = {}
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attributes = Object.fromEntries(
      [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3]]),
    )
    const key = attributes.property ?? attributes.name
    if (key && attributes.content) meta[key] ??= decode(attributes.content)
  }
  const title = meta['og:title'] ?? decode(html.match(/<title[^>]*>([^<]*)/i)?.[1]?.trim() ?? '')
  if (!title) return null
  let image
  try {
    const found = meta['og:image'] && new URL(meta['og:image'], url)
    if (found?.protocol === 'https:') image = found.href
  } catch {}
  return { title, description: meta['og:description'] ?? meta.description, image }
}

async function fetchPreview(url) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { 'user-agent': 'link-preview-bot' },
    })
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return null
    return parsePreview(await response.text(), response.url)
  } catch {
    return null
  }
}

const element = (tagName, className, children, properties = {}) => ({
  type: 'paragraph',
  data: { hName: tagName, hProperties: { className, ...properties } },
  children,
})
const text = (value) => ({ type: 'text', value })

const bareUrl = (node) => {
  if (node.type !== 'paragraph' || node.children.length !== 1) return null
  const [link] = node.children
  if (link.type !== 'link' || !/^https?:\/\//.test(link.url)) return null
  return link.children.length === 1 && link.children[0].value === link.url ? link.url : null
}

export default function remarkLinkCard() {
  return async (tree) => {
    const found = []
    // Only top-level blocks and those in containers, never inside lists or tables
    const walk = (node) =>
      node.children?.forEach((child, index) => {
        const url = bareUrl(child)
        if (url) found.push({ parent: node, index, url })
        else if (!['list', 'table', 'footnoteDefinition'].includes(child.type)) walk(child)
      })
    walk(tree)

    await Promise.all(
      found.map(async ({ parent, index, url }) => {
        if (!cache.has(url)) cache.set(url, fetchPreview(url))
        const preview = await cache.get(url)
        if (!preview) return
        const body = [element('span', 'link-card__title', [text(preview.title)])]
        if (preview.description)
          body.push(element('span', 'link-card__description', [text(preview.description)]))
        body.push(element('span', 'link-card__host', [text(new URL(url).host)]))
        const children = [element('span', 'link-card__body', body)]
        if (preview.image)
          children.push(
            element('img', 'link-card__image', [], { src: preview.image, alt: '', loading: 'lazy' }),
          )
        parent.children[index] = element('a', 'link-card', children, { href: url })
      }),
    )
  }
}
