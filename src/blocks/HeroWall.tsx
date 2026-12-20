import Section from '../components/Section'
import { typograph } from '../lib/typography'
import { Actions, Body, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './HeroWall.module.css'

/** H01 — monumental wall: two-line H1 (second word italic BURGUNDY), large photo + overlapping small one, SAGE band. */
export default function HeroWall({ block }: BlockProps) {
  const [first, ...rest] = block.title.split(' ')
  const [main, small] = block.photos
  return (
    <Section block={block} className={s.wall}>
      <Inner className={s.grid}>
        <Heading block={block} className={s.title}>
          <span className={s.line1}>{typograph(first)}</span>{' '}
          <em className={s.line2}>{typograph(rest.join(' '))}</em>
        </Heading>
        <div className={s.text}>
          <Body block={block} className={s.body} />
          <Actions block={block} />
        </div>
        <div className={s.media}>
          {main && (
            <Frame slot={main} priority className={s.main}
              sizes="(max-width: 767px) 80vw, (max-width: 1023px) 55vw, 675px" />
          )}
          {small && (
            <Frame slot={small} framed className={s.small}
              sizes="(max-width: 767px) 40vw, (max-width: 1023px) 26vw, 294px" />
          )}
        </div>
      </Inner>
    </Section>
  )
}
