import { execFileSync } from 'node:child_process'
import { fromVuePress } from '../../plugins/vuepress.mjs'
import { getCollection, getEntry, type CollectionEntry } from 'astro:content'

export const tagSlug = (tag: string) =>
  tag.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase().replace(/\s+/g, '-')

export const formatDate = (date: Date) =>
  date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

const plain = (markdown: string) =>
  markdown
    .replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}|<[^>]+>/g, '')
    .replace(/^(import|export) .*$|^:::.*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6} |[*`~>]/gm, '')
    .replace(/\s+/g, ' ')
    .trim()

// The trailing dots show that the text goes on
const clip = (text: string) => (text.length > 160 ? `${text.slice(0, 160)}...` : text)

function lastUpdated(file: string) {
  const seconds = execFileSync('git', ['log', '-1', '--format=%ct', '--', file], { encoding: 'utf8' }).trim()
  return seconds ? new Date(Number(seconds) * 1000) : undefined
}

async function toPost(entry: CollectionEntry<'blog'>) {
  const body = fromVuePress(entry.body ?? '')
  const title = body.match(/^# (.+)$/m)?.[1].trim()
  if (!title) throw new Error(`${entry.filePath}: a "# title" heading is required`)
  const marker = entry.filePath!.endsWith('.mdx') ? /\{\/\*\s*truncate\s*\*\/\}/ : /<!--\s*truncate\s*-->/
  // Without the marker the whole post counts as the intro
  const [intro, rest = ''] = body.split(marker)

  const authors = await Promise.all(
    entry.data.authors.map(async (ref) => {
      const author = await getEntry(ref)
      if (!author) throw new Error(`${entry.filePath}: unknown author "${ref.id}"`)
      return { id: author.id, ...author.data }
    }),
  )
  const words = [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(body)].filter((s) => s.isWordLike)

  return {
    entry,
    title,
    url: `/posts/${entry.id}`,
    date: entry.data.date,
    tags: entry.data.tags,
    authors,
    excerpt: entry.data.description ?? clip(plain(intro.replace(/^# .+$/m, '')) || plain(rest)),
    minutes: Math.max(1, Math.ceil(words.length / 200)),
    updated: lastUpdated(entry.filePath!),
  }
}

export type Post = Awaited<ReturnType<typeof toPost>>

// Newest first
export async function getPosts() {
  const posts = await Promise.all((await getCollection('blog')).map(toPost))
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime() || b.entry.id.localeCompare(a.entry.id))
}

export function groupByYear(posts: Post[]) {
  const years = new Map<number, Post[]>()
  for (const post of posts) {
    const year = post.date.getUTCFullYear()
    years.set(year, [...(years.get(year) ?? []), post])
  }
  return [...years]
}

export function groupByTag(posts: Post[]) {
  const tags = new Map<string, { name: string; slug: string; posts: Post[] }>()
  for (const post of posts)
    for (const name of post.tags) {
      const slug = tagSlug(name)
      if (!tags.has(slug)) tags.set(slug, { name, slug, posts: [] })
      tags.get(slug)!.posts.push(post)
    }
  return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, 'ja'))
}
