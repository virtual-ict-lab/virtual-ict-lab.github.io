import { expect, test } from 'bun:test'
import { fromVuePress } from '../plugins/vuepress.mjs'

const convert = (...lines) => fromVuePress(lines.join('\n'))

test('折りたたみとタブを HTML にする', () => {
  const details = convert('::: details 答え', '本文', ':::')
  expect(details).toContain('<summary>答え</summary>')
  expect(details).toContain('</details>')

  const tabs = convert('::: tabs', '@tab A', 'a', '@tab:active B', 'b', ':::')
  expect(tabs).toContain('data-label="A"')
  expect(tabs).toContain('data-label="B"')
  expect(tabs.match(/<div/g)).toHaveLength(tabs.match(/<\/div>/g).length)
})

test('注釈の見出しとコードのファイル名を今の書き方にする', () => {
  expect(convert('::: tip 見出し', ':::')).toBe(':::tip[見出し]\n:::')
  expect(convert('```rust main.rs', '```')).toBe('```rust title="main.rs"\n```')
})

test('今の書き方とコードの中身は変えない', () => {
  for (const source of [':::note[見出し]\n本文\n:::', '```md\n::: details x\n[[toc]]\n:::\n```']) {
    expect(fromVuePress(source)).toBe(source)
  }
})
