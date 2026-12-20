import Section from '../components/Section'
import { Actions, Body, Frame, Heading, type BlockProps } from './parts'
import Split from './Split'
import s from './ContactHero.module.css'

/** C01 — laconic contact hero: H1 and text; horizontal sea photo (focal point from images.json). */
export default function ContactHero({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        side="right"
        head={<Heading block={block} />}
        text={<><Body block={block} className={s.body} /><Actions block={block} /></>}
        mediaClassName={s.media}
        media={photo && <Frame slot={photo} ratio="10 / 7" priority={block.heading === 'H1'}
          sizes="(max-width: 767px) calc(100vw - 46px), (max-width: 1023px) 45vw, 650px" />}
      />
    </Section>
  )
}
