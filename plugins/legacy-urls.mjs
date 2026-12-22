import { access, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Keeps what the VuePress site published working: list URLs, feed URLs, the
// unlisted template. Posts and pages keep their URLs without help
export default function legacyUrls() {
  return {
    name: 'legacy-urls',
    async postBuild({ outDir }) {
      const redirect = async (from, to) => {
        const url = encodeURI(to)
        await mkdir(path.join(outDir, from), { recursive: true })
        await writeFile(
          path.join(outDir, from, 'index.html'),
          `<!DOCTYPE html><meta charset="utf-8"><title>Redirecting</title><meta name="robots" content="noindex"><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${url}"><a href="${url}">${url}</a>`,
        )
      }
      await redirect('article', '/posts')
      await redirect('tag', '/posts/tags')
      await redirect('timeline', '/posts/archive')
      const tags = path.join(outDir, 'posts', 'tags')
      for (const file of await readdir(tags)) {
        if (!file.endsWith('.html')) continue
        const name = file.slice(0, -'.html'.length)
        await redirect(path.join('tag', name), `/posts/tags/${name}`)
      }

      for (const feed of ['rss.xml', 'atom.xml', 'feed.json'])
        await copyFile(path.join(outDir, 'posts', feed), path.join(outDir, feed))

      // Done here, not in the post, so that articles copied from it are indexed
      const template = path.join(outDir, 'posts', 'template.html')
      await access(template)
      const html = await readFile(template, 'utf8')
      await writeFile(template, html.replace('<head>', '<head><meta name="robots" content="noindex">'))
    },
  }
}
