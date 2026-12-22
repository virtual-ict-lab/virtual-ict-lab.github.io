import Head from '@docusaurus/Head'
import Link from '@docusaurus/Link'
import useBaseUrl from '@docusaurus/useBaseUrl'
import Layout from '@theme/Layout'

const webSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Virtual ICT Lab',
  alternateName: ['バーチャルICTラボ', 'vICT'],
  url: 'https://virtual-ict-lab.github.io/',
}

export default function Home() {
  return (
    <Layout
      title="バーチャルICTラボ (vICT)"
      description="バーチャルICTラボ（vICT）は，ICTの学びと実践を共有するブログです"
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(webSite)}</script>
      </Head>
      <main className="container margin-vert--xl text--center">
        <img src={useBaseUrl('icons/icon-512.png')} alt="" width="192" height="192" />
        <h1>vICT (Virtual ICT Lab)</h1>
        <p>バーチャルICTラボ</p>
        <Link className="button button--primary margin--sm" to="/posts">記事を読む</Link>
        <Link className="button button--secondary margin--sm" to="/about">このサイトについて</Link>
        <Link className="button button--secondary margin--sm" to="/contribute-guide">記事を書く</Link>
      </main>
    </Layout>
  )
}
