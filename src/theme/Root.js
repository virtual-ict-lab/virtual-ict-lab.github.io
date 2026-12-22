import FootnotePreview from '../components/FootnotePreview.jsx'

export default function Root({ children }) {
  return (
    <>
      {children}
      <FootnotePreview />
    </>
  )
}
