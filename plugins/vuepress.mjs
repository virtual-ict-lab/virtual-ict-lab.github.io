// Posts written for VuePress stay as their authors wrote them: the syntax is
// rewritten in memory just before the Markdown is parsed
const ADMONITIONS = ['note', 'tip', 'info', 'warning', 'danger']

export function fromVuePress(source) {
  const open = []
  let fence
  const tab = (label) =>
    `<div class="tab-item" role="tabpanel" data-value="${label}" data-label="${label}">`
  const convert = (line) => {
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/)?.[1]
      if (close && close[0] === fence[0] && close.length >= fence.length) fence = undefined
      return line
    }
    const code = line.match(/^(\s*(`{3,}|~{3,}))([\w+-]*)[ \t]*(.*)$/)
    if (code) {
      fence = code[2]
      const [, start, , lang, meta] = code
      // ```rust main.rs -> ```rust title="main.rs"
      return meta && /^[^\s={}"]+\.\w+$/.test(meta) ? `${start}${lang} title="${meta}"` : line
    }
    if (/^\[\[toc\]\]\s*$/i.test(line)) return ''
    const [, name, title = ''] = line.match(/^::: *(\w+)[ \t]*(.*?)\s*$/) ?? []
    if (name === 'details') {
      open.push('</details>')
      return `<details>\n<summary>${title || '詳細'}</summary>\n`
    }
    if (name === 'tabs') {
      open.push('tabs')
      return '<div class="tabs" data-tabs>\n'
    }
    if (name) {
      open.push(':::')
      // `:::note[title]` is already in this site's syntax
      if (/^[[{]/.test(title)) return line
      return ADMONITIONS.includes(name) ? `:::${name}${title && `[${title}]`}` : line
    }
    const label = open.at(-1)?.startsWith('tabs') && line.match(/^@tab(?::active)?[ \t]+(.*?)\s*$/)?.[1]
    if (label) {
      const first = open.at(-1) === 'tabs'
      open[open.length - 1] = 'tabs:item'
      return `${first ? '' : '\n</div>\n'}\n${tab(label)}\n`
    }
    if (/^:::\s*$/.test(line) && open.length) {
      const closing = open.pop()
      if (closing === ':::') return line
      if (closing === 'tabs:item') return '\n</div>\n</div>\n'
      return `\n${closing === 'tabs' ? '</div>' : closing}\n`
    }
    return line
  }
  return source.split('\n').map(convert).join('\n')
}

export function remarkVuePress() {
  const parse = this.parser
  this.parser = (document, file) => {
    if (file.path?.endsWith('.md')) document = file.value = fromVuePress(document)
    return parse.call(this, document, file)
  }
}
