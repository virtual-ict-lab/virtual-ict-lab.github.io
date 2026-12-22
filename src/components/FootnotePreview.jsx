import { useLocation } from '@docusaurus/router'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const BACKREF = 'a[data-footnote-backref]'

// Shows the paragraph a footnote was referenced from, on hover or focus of its
// return link
export default function FootnotePreview() {
  const [preview, setPreview] = useState(null)
  const [position, setPosition] = useState({})
  const panel = useRef(null)
  const anchor = useRef(null)
  const closeTimer = useRef()
  const { pathname } = useLocation()

  const hide = useCallback(() => {
    clearTimeout(closeTimer.current)
    for (const name of ['aria-controls', 'aria-expanded', 'aria-haspopup'])
      anchor.current?.removeAttribute(name)
    anchor.current = null
    setPreview(null)
  }, [])

  const place = useCallback(() => {
    if (!anchor.current || !panel.current) return
    const width = Math.min(360, window.innerWidth - 24)
    const bounds = anchor.current.getBoundingClientRect()
    const height = panel.current.offsetHeight
    const top = bounds.top >= height + 20 ? bounds.top - height - 10 : bounds.bottom + 10
    setPosition({
      width,
      left: Math.max(12, Math.min(bounds.left - width / 2, window.innerWidth - width - 12)),
      top: Math.max(12, Math.min(top, window.innerHeight - height - 12)),
    })
  }, [])

  // Placed before painting, once the panel's height is known
  useLayoutEffect(place, [preview, place])

  useEffect(hide, [pathname, hide])

  useEffect(() => {
    const show = (next) => {
      clearTimeout(closeTimer.current)
      if (next === anchor.current) return
      const target = document.getElementById(decodeURIComponent(next.hash.slice(1)))
      const source = target?.closest('p, li, blockquote, h1, h2, h3, h4, h5, h6')
      if (!source) return
      const content = source.cloneNode(true)
      content.querySelectorAll('[data-footnote-ref], .hash-link').forEach((node) => node.remove())
      const text = content.textContent.replace(/\s+/g, ' ').trim()
      if (!text) return

      hide()
      anchor.current = next
      next.setAttribute('aria-controls', 'footnote-source-preview')
      next.setAttribute('aria-expanded', 'true')
      next.setAttribute('aria-haspopup', 'dialog')
      setPreview({
        text: text.length > 280 ? `${text.slice(0, 280)}…` : text,
        href: next.getAttribute('href'),
      })
    }

    const inPanel = (node) => panel.current?.contains(node)

    const onEnter = (event) => {
      if (event.pointerType === 'touch') return
      if (inPanel(event.target)) return clearTimeout(closeTimer.current)
      const next = event.target instanceof Element ? event.target.closest(BACKREF) : null
      if (next) show(next)
    }

    const onLeave = (event) => {
      const current = anchor.current
      if (!current) return
      if (
        event.type === 'pointerout' &&
        (document.activeElement === current || inPanel(document.activeElement))
      )
        return
      if (current.contains(event.relatedTarget) || inPanel(event.relatedTarget)) return
      if (current.contains(event.target) || inPanel(event.target)) {
        clearTimeout(closeTimer.current)
        closeTimer.current = setTimeout(hide, 180)
      }
    }

    const onScroll = () => {
      const current = anchor.current
      if (current && document.activeElement === current) {
        const bounds = current.getBoundingClientRect()
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) return place()
      }
      hide()
    }

    const onKeydown = (event) => {
      const current = anchor.current
      if (!current) return
      if (event.key === 'Escape') {
        if (inPanel(document.activeElement)) current.focus()
        hide()
      } else if (event.key === 'Tab' && !event.shiftKey && event.target === current) {
        event.preventDefault()
        panel.current?.querySelector('a').focus()
      } else if (event.key === 'Tab' && inPanel(event.target)) {
        if (event.shiftKey) {
          event.preventDefault()
          current.focus()
          return
        }
        // The panel is outside the article, so go on from the return link
        const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter(
          (element) =>
            element.tabIndex >= 0 && !element.disabled && element.getClientRects().length && !inPanel(element),
        )
        const next = controls[controls.indexOf(current) + 1]
        if (next) event.preventDefault()
        hide()
        next?.focus()
      }
    }

    const listeners = [
      [document, 'pointerover', onEnter],
      [document, 'pointerout', onLeave],
      [document, 'focusin', onEnter],
      [document, 'focusout', onLeave],
      [document, 'keydown', onKeydown],
      [window, 'scroll', onScroll, true],
      [window, 'resize', hide],
    ]
    for (const [target, ...args] of listeners) target.addEventListener(...args)
    return () => {
      hide()
      for (const [target, ...args] of listeners) target.removeEventListener(...args)
    }
  }, [hide, place])

  if (!preview) return null
  return (
    <aside
      ref={panel}
      id="footnote-source-preview"
      className="footnote-source-preview"
      role="dialog"
      aria-label="脚注を参照している本文"
      style={position}
    >
      <strong>元の本文</strong>
      <p>{preview.text}</p>
      <a href={preview.href} onClick={hide}>
        本文へ戻る
      </a>
    </aside>
  )
}
