import Section from '../components/Section'
import { Markdown } from '../lib/markdown'
import { Actions, Body, Heading, Inner, Note, Rule, cx, type BlockProps } from './parts'
import s from './Essay.module.css'

/**
 * Editorial essay. Desktop: rule, heading left (5/12), text right (7/12, ≤735px).
 * kind 'quote' → first paragraph as an italic lead; kind 'comparison' → first three paragraphs as columns.
 */
export default function Essay({ block }: BlockProps) {
  const comparison = block.kind === 'comparison'
  return (
    <Section block={block}>
      <Inner className={cx(s.essay, comparison && s.comparison, block.kind === 'quote' && s.lead)}>
        <Rule className={s.rule} />
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          {comparison ? <Comparison source={block.body} /> : <Body block={block} />}
          <Note block={block} />
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}

function Comparison({ source }: { source: string }) {
  const paras = source.trim().split(/\n{2,}/)
  const columns = paras.slice(0, 3)
  const rest = paras.slice(3).join('\n\n')
  return (
    <>
      <div className={s.compare} data-compare="">
        {columns.map((p, i) => <div key={i} className={s.column}><Markdown source={p} /></div>)}
      </div>
      {rest && <div className={s.rest}><Markdown source={rest} /></div>}
    </>
  )
}
