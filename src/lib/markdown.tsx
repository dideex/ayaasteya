import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { typograph } from './typography'

const INLINE = /\*\*(?=[^\s*])(.+?)(?<=\S)\*\*|\*(?=[^\s*])(.+?)(?<=\S)\*/gs

// Text node(s): typograph applied to every segment, "\n" becomes <br/>.
function lines(text: string): ReactNode[] {
  return text.split('\n').flatMap((part, i) => {
    const t = typograph(part)
    return i === 0 ? [t] : [<br key={`br${i}`} />, t]
  })
}

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let key = 0
  const push = (node: ReactNode) => out.push(<Fragment key={key++}>{node}</Fragment>)
  for (const m of text.matchAll(INLINE)) {
    const i = m.index ?? 0
    if (i > last) push(lines(text.slice(last, i)))
    push(m[1] !== undefined ? <strong>{lines(m[1])}</strong> : <em>{lines(m[2])}</em>)
    last = i + m[0].length
  }
  if (last < text.length) push(lines(text.slice(last)))
  return out
}

type Kind = 'ul' | 'ol' | 'h3' | 'quote' | 'p'

function classify(line: string): { kind: Kind; text: string } {
  let m
  if ((m = /^- (.*)$/.exec(line))) return { kind: 'ul', text: m[1] }
  if ((m = /^\d+\. (.*)$/.exec(line))) return { kind: 'ol', text: m[1] }
  if ((m = /^### (.*)$/.exec(line))) return { kind: 'h3', text: m[1].trim() }
  if ((m = /^> ?(.*)$/.exec(line))) return { kind: 'quote', text: m[1] }
  return { kind: 'p', text: line.trim() }
}

export function Markdown({ source, inline = false }: { source: string; inline?: boolean }) {
  const text = source.replace(/\r\n?/g, '\n').trim()
  if (inline) return <>{renderInline(text)}</>

  const nodes: ReactNode[] = []
  text.split(/\n{2,}/).forEach((chunk, bi) => {
    const groups: { kind: Kind; items: string[] }[] = []
    for (const raw of chunk.split('\n')) {
      if (!raw.trim()) continue
      const { kind, text: t } = classify(raw)
      const g = groups[groups.length - 1]
      // list items and headings are one entry per line; paragraphs/quotes merge lines
      if (g && g.kind === kind && kind !== 'h3') g.items.push(t)
      else groups.push({ kind, items: [t] })
    }
    groups.forEach((g, gi) => {
      const key = `${bi}-${gi}`
      if (g.kind === 'ul' || g.kind === 'ol') {
        const items = g.items.map((it, i) => <li key={i}>{renderInline(it)}</li>)
        nodes.push(g.kind === 'ul' ? <ul key={key}>{items}</ul> : <ol key={key}>{items}</ol>)
      } else if (g.kind === 'h3') nodes.push(<h3 key={key}>{renderInline(g.items[0])}</h3>)
      else if (g.kind === 'quote')
        nodes.push(<blockquote key={key}>{renderInline(g.items.join('\n'))}</blockquote>)
      else nodes.push(<p key={key}>{renderInline(g.items.join('\n'))}</p>)
    })
  })
  return <>{nodes}</>
}
