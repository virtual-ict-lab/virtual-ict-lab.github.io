export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }
  return (
    <button type="button" className="cursor-pointer text-lg noscript:hidden" onClick={toggle} aria-label="ライトモードとダークモードを切り替える">
      ◐
    </button>
  )
}
