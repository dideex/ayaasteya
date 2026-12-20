import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './Gallery.module.css'

/** T08 — photo gallery: H2, two photos side by side (second lower), text below. */
export default function Gallery({ block }: BlockProps) {
  const [first, second] = block.photos
  return (
    <Section block={block}>
      <Inner className={s.grid}>
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          <Body block={block} />
          <Actions block={block} />
        </div>
        <div className={s.media}>
          {first && <Frame slot={first} className={s.first} ratio="1 / 1.03"
            sizes="(max-width: 767px) 85vw, (max-width: 1023px) 48vw, 616px" />}
          {second && <Frame slot={second} className={s.second} ratio="1.05 / 1"
            sizes="(max-width: 767px) 70vw, (max-width: 1023px) 40vw, 520px" />}
        </div>
      </Inner>
    </Section>
  )
}
