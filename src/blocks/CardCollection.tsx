import Section from '../components/Section'
import { getWorks } from '../content'
import { Actions, Body, Heading, Inner, type BlockProps } from './parts'
import WorkCard from './WorkCard'
import s from './CardCollection.module.css'

/** Collection of journal covers (H05, L03): grid 5 → 2 → 1. */
export default function CardCollection({ block }: BlockProps) {
  const works = getWorks(block.workIds)
  return (
    <Section block={block}>
      <Inner>
        <div className={s.intro}>
          <Heading block={block} />
          <Body block={block} className={s.body} />
          <Actions block={block} />
        </div>
        <div className={s.grid}>
          {works.map((w) => (
            <WorkCard key={w.id} work={w} cover
              coverSizes="(max-width: 359px) calc(100vw - 32px), (max-width: 1023px) 45vw, 236px" />
          ))}
        </div>
      </Inner>
    </Section>
  )
}
