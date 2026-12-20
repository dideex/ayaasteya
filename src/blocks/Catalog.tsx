import Section from '../components/Section'
import { visibleWorks } from '../content'
import { Inner, Intro, type BlockProps } from './parts'
import WorkCard from './WorkCard'
import s from './Catalog.module.css'

/** L05 — catalogue of all visible works (3 → 1). Search/filter arrive with Task 8. */
export default function Catalog({ block }: BlockProps) {
  return (
    <Section block={block}>
      <Inner>
        <Intro block={block} />
        <div className={s.grid}>
          {visibleWorks.map((w) => <WorkCard key={w.id} work={w} text />)}
        </div>
      </Inner>
    </Section>
  )
}
