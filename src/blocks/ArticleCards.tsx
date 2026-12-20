import Section from '../components/Section'
import { getWorks } from '../content'
import { Actions, Body, Heading, Inner, type BlockProps } from './parts'
import WorkCard from './WorkCard'
import s from './ArticleCards.module.css'

/** L04 — thematic season: intro, CTAs, two article cards (2 → 1). */
export default function ArticleCards({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <div className={s.intro}>
          <Heading block={block} />
          <Body block={block} className={s.body} />
          <Actions block={block} />
        </div>
        <div className={s.grid}>
          {getWorks(block.workIds).map((w) => <WorkCard key={w.id} work={w} text />)}
        </div>
      </Inner>
    </Section>
  )
}
