import Section from '../components/Section'
import { Actions, Body, Heading, Inner, Rule, type BlockProps } from './parts'
import s from './StatusBand.module.css'

/** Status band: heading, rule, availability text (short or full, as authored) and optional CTA. */
export default function StatusBand({ block }: BlockProps) {
  return (
    <Section block={block} className={s.band}>
      <Inner>
        <div className={s.col}>
          <Heading block={block} className={s.title} />
          <Rule className={s.rule} />
          <Body block={block} />
          <Actions block={block} />
        </div>
      </Inner>
    </Section>
  )
}
