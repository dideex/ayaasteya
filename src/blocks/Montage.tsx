import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './Montage.module.css'

/** H06 — cinematic montage: large photo bleeding left, framed square overlay, heading field, four H3 arts. */
export default function Montage({ block }: BlockProps) {
  const [main, square] = block.photos
  return (
    <Section block={block} className={s.montage}>
      <Inner className={s.grid}>
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          <Body block={block} />
          <Actions block={block} />
        </div>
        <div className={s.media}>
          {main && <Frame slot={main} className={s.main} ratio="4 / 5"
            sizes="(max-width: 767px) 80vw, (max-width: 1023px) 50vw, 620px" />}
          {square && <Frame slot={square} framed className={s.square} ratio="1 / 1"
            sizes="(max-width: 767px) 42vw, (max-width: 1023px) 24vw, 350px" />}
        </div>
      </Inner>
    </Section>
  )
}
