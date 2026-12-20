import Section from '../components/Section'
import { Markdown } from '../lib/markdown'
import { Actions, Heading, Inner, Rule, type BlockProps } from './parts'
import s from './TypographicPause.module.css'

/** H03 — typographic pause: H2, full-width rule, large italic BURGUNDY phrase. */
export default function TypographicPause({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <Heading block={block} className={s.title} />
        <Rule className={s.rule} />
        <div className={s.phrase}>
          <blockquote className={s.quote}><Markdown source={block.body} /></blockquote>
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}
