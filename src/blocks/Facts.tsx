import Section from '../components/Section'
import { Actions, Body, Heading, Inner, Rule, type BlockProps } from './parts'
import s from './Facts.module.css'

/** A04 — facts field: rule, heading left, factual text right (same rhythm as the split essay). */
export default function Facts({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <Rule className={s.rule} />
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          <Body block={block} />
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}
