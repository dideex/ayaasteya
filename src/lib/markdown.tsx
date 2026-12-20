import type { ReactNode } from 'react'
import { typograph } from './typography'

const INLINE = /\*\*(?=[^\s*])(.+?)(?<=\S)\*\*|\*(?=[^\s*])(.+?)(?<=\S)\*/gs

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let key = 0
  for (const m of text.matchAll(INLINE)) {
    const i = m.index ?? 0
    if (i > last) out.push(typograph(text.slice(last, i)))
    out.push(
      m[1] !== undefined ? (
        <strong key={key++}>{typograph(m[1])}</strong>
      ) : (
        <em key={key++}>{typograph(m[2])}</em>
      ),
    )
    last = i + m[0].length
  }
  if (last < text.length) out.push(typograph(text.slice(last)))
  return out
}

const isItem = (l: string) => /^- /.test(l)

export function Markdown({ source, inline = false }: { source: string; inline?: boolean }) {
  const text = source.replace(/\r\n?/g, '\n').trim()
  if (inline) return <>{renderInline(text.replace(/\s*\n\s*/g, ' '))}</>

  const nodes: ReactNode[] = []
  text.split(/\n{2,}/).forEach((chunk, bi) => {
    const lines = chunk.split('\n')
    let para: string[] = []
    let items: string[] = []
    const flushPara = () => {
      if (para.length) nodes.push(<p key={`${bi}p${nodes.length}`}>{renderInline(para.join(' '))}</p>)
      para = []
    }
    const flushItems = () => {
      if (items.length)
        nodes.push(
          <ul key={`${bi}u${nodes.length}`}>
            {items.map((it, i) => (
              <li key={i}>{renderInline(it)}</li>
            ))}
          </ul>,
        )
      items = []
    }
    for (const line of lines) {
      if (isItem(line)) {
        flushPara()
        items.push(line.slice(2).trim())
      } else if (line.trim()) {
        flushItems()
        para.push(line.trim())
      }
    }
    flushPara()
    flushItems()
  })
  return <>{nodes}</>
}
