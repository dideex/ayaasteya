import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Rule, type BlockProps } from './parts'
import Split from './Split'
import s from './PortraitBand.module.css'

/** H02 — BURGUNDY band: monumental name, rule, text; framed portrait on the right. */
export default function PortraitBand({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        side="right"
        narrow
        head={<><Heading block={block} className={s.title} /><Rule className={s.rule} /></>}
        text={<><Body block={block} /><Actions block={block} /></>}
        media={photo && (
          <Frame slot={photo} framed sizes="(max-width: 767px) 85vw, (max-width: 1023px) 45vw, 436px" />
        )}
        mediaClassName={s.media}
      />
    </Section>
  )
}
