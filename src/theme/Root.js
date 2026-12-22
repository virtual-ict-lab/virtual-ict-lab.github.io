// Mermaid の図にマウスを乗せると出る "transition is not a function" を防ぐ
import 'd3-transition'
import FootnotePreview from '../components/FootnotePreview.jsx'

export default function Root({ children }) {
  return (
    <>
      {children}
      <FootnotePreview />
    </>
  )
}
