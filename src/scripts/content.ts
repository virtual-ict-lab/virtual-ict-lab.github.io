// Small behaviors of rendered Markdown

for (const tabs of document.querySelectorAll<HTMLElement>('[data-tabs]')) {
  const panels = [...tabs.querySelectorAll<HTMLElement>(':scope > .tab-item')]
  const list = document.createElement('div')
  list.className = 'tab-list not-prose'
  list.role = 'tablist'
  const select = (index: number) =>
    panels.forEach((panel, i) => {
      panel.hidden = i !== index
      const button = list.children[i] as HTMLButtonElement
      button.ariaSelected = String(i === index)
      button.tabIndex = i === index ? 0 : -1
    })
  panels.forEach((panel, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.role = 'tab'
    button.textContent = panel.dataset.label!
    button.onclick = () => select(i)
    list.append(button)
  })
  list.onkeydown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    const index = [...list.children].indexOf(document.activeElement!)
    const next = (index + step + panels.length) % panels.length
    select(next)
    ;(list.children[next] as HTMLElement).focus()
  }
  tabs.prepend(list)
  select(0)
}

for (const heading of document.querySelectorAll('.prose :is(h2, h3, h4)[id]:not(.sr-only)')) {
  const anchor = document.createElement('a')
  anchor.className = 'heading-anchor'
  anchor.href = `#${heading.id}`
  anchor.ariaLabel = `${heading.textContent}への直接リンク`
  anchor.textContent = '#'
  heading.append(anchor)
}

for (const pre of document.querySelectorAll<HTMLElement>('pre.astro-code')) {
  const block = document.createElement('div')
  block.className = 'code-block not-prose'
  pre.before(block)
  if (pre.dataset.title) {
    const title = document.createElement('div')
    title.className = 'code-title'
    title.textContent = pre.dataset.title
    block.append(title)
  }
  const copy = document.createElement('button')
  copy.type = 'button'
  copy.className = 'code-copy'
  copy.textContent = 'コピー'
  copy.onclick = async () => {
    await navigator.clipboard.writeText(pre.querySelector('code')!.textContent!)
    copy.textContent = 'コピーしました'
    setTimeout(() => (copy.textContent = 'コピー'), 1500)
  }
  block.append(pre, copy)
}

const diagrams = [...document.querySelectorAll('code.language-mermaid')].map((code) => {
  const container = document.createElement('div')
  container.className = 'mermaid-diagram not-prose'
  code.parentElement!.replaceWith(container)
  return { container, source: code.textContent! }
})

if (diagrams.length) {
  // Loaded only on pages that have a diagram
  const { default: mermaid } = await import('mermaid')
  let queue = Promise.resolve()
  const render = () => {
    queue = queue.then(async () => {
      const dark = document.documentElement.dataset.theme === 'dark'
      mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default' })
      for (const [i, { container, source }] of diagrams.entries()) {
        const { svg, bindFunctions } = await mermaid.render(`mermaid-${i}-${Date.now()}`, source)
        container.innerHTML = svg
        bindFunctions?.(container)
      }
    })
  }
  render()
  new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['data-theme'] })
}

export {}
