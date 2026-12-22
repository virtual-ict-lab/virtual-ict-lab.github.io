import { useEffect, useRef, useState } from 'react'

let pagefind
// Written by the build, so it is not there on the development server
const load = async () => (pagefind ??= await import(/* @vite-ignore */ `${location.origin}/pagefind/pagefind.js`))

export default function Search() {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const onKeydown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        if (!dialog.current.open) dialog.current.showModal()
      }
    }
    document.addEventListener('keydown', onKeydown)
    return () => document.removeEventListener('keydown', onKeydown)
  }, [])

  useEffect(() => {
    let stale = false
    const run = async () => {
      if (!query.trim()) return { results: [], message: '' }
      try {
        const found = await (await load()).search(query)
        const results = await Promise.all(found.results.slice(0, 8).map((result) => result.data()))
        return { results, message: results.length ? '' : '見つかりませんでした' }
      } catch {
        return { results: [], message: '検索はビルドしたサイトでのみ使えます' }
      }
    }
    run().then((next) => {
      if (stale) return
      setResults(next.results)
      setMessage(next.message)
    })
    return () => {
      stale = true
    }
  }, [query])

  return (
    <>
      <button
        type="button"
        className="noscript:hidden cursor-pointer rounded-full bg-neutral-100 px-3 py-1 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-300"
        onClick={() => dialog.current.showModal()}
      >
        検索 <kbd className="ml-2 text-xs max-sm:hidden">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="サイト内検索"
        className="mx-auto mt-20 w-[min(36rem,92vw)] rounded-lg bg-white p-4 text-neutral-900 shadow-xl backdrop:bg-black/50 dark:bg-neutral-800 dark:text-neutral-100"
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="記事を検索"
          aria-label="検索語"
          className="w-full rounded border border-neutral-300 px-3 py-2 dark:border-neutral-600"
        />
        {message && <p className="mt-3">{message}</p>}
        <ul className="max-h-[60vh] overflow-y-auto">
          {results.map((result) => (
            <li key={result.url} className="mt-3">
              <a className="font-bold text-primary" href={result.url.replace(/\.html$/, '')}>{result.meta.title}</a>
              {/* Pagefind escapes the excerpt and only adds <mark> */}
              <p className="text-sm" dangerouslySetInnerHTML={{ __html: result.excerpt }} />
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}
