import Section from '../components/Section'
import { Markdown } from '../lib/markdown'
import { Actions, Heading, Inner, Rule, type BlockProps } from './parts'
import s from './Quote.module.css'

/** Quote: H2, then an indented rule and a large italic statement, CTAs below. */
export default function Quote({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <Heading block={block} className={s.title} />
        <div className={s.col}>
          <Rule className={s.rule} />
          <blockquote className={s.quote}><Markdown source={block.body} /></blockquote>
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}
