import Section from '../components/Section'
import { getWorks } from '../content'
import { Inner, Intro, type BlockProps } from './parts'
import WorkCard from './WorkCard'
import s from './ArticleCards.module.css'

/** L04 — thematic season: intro, CTAs, two article cards (2 → 1). */
export default function ArticleCards({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <Intro block={block} />
        <div className={s.grid}>
          {getWorks(block.workIds).map((w) => <WorkCard key={w.id} work={w} text />)}
        </div>
      </Inner>
    </Section>
  )
}
