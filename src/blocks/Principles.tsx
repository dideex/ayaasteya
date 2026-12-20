import Section from '../components/Section'
import { Markdown } from '../lib/markdown'
import { Actions, Heading, Inner, type BlockProps } from './parts'
import s from './Principles.module.css'

type Parsed = { ordered: boolean; items: string[]; rest: string[] }

/** Markdown list (or bold-led paragraphs) → items; trailing plain paragraphs are kept as notes. */
export function parsePrinciples(source: string): Parsed {
  const out: Parsed = { ordered: false, items: [], rest: [] }
  for (const chunk of source.trim().split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((l) => l.trim())
    const ul = lines.every((l) => /^- /.test(l))
    const ol = lines.every((l) => /^\d+\. /.test(l))
    if (ul || ol) {
      out.ordered = ol
      out.items.push(...lines.map((l) => l.replace(/^(- |\d+\. )/, '')))
    } else if (/^\*\*[^*]+\*\*/.test(chunk) && out.rest.length === 0) {
      out.items.push(lines.join('\n'))
    } else {
      out.rest.push(chunk)
    }
  }
  return out
}

/** Principles: list in two editorial columns (one on mobile); bold leads set in Cormorant. */
export default function Principles({ block }: BlockProps) {
  const { ordered, items, rest } = parsePrinciples(block.body)
  const List = ordered ? 'ol' : 'ul'
  return (
    <Section block={block}>
      <Inner>
        <Heading block={block} className={s.title} />
        <div className={s.col}>
          <List role="list" className={ordered ? `${s.list} ${s.ordered}` : s.list}>
            {items.map((it, i) => <li key={i} className={s.item}><Markdown source={it} inline /></li>)}
          </List>
          {rest.length > 0 && (
            <div className={s.rest}><Markdown source={rest.join('\n\n')} /></div>
          )}
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}
