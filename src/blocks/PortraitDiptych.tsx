import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Rule, Subtitle, type BlockProps } from './parts'
import Split from './Split'
import s from './PortraitDiptych.module.css'

// From the R06 previews (no data field): /philosophy and /studio open with the photo on the left.
const PHOTO_LEFT = new Set(['F01', 'T01'])

/** Page-opening portrait diptych: rule + H1, subtitle, text; large photo with a small framed overlay. */
export default function PortraitDiptych({ block }: BlockProps) {
  const [main, small] = block.photos
  const left = PHOTO_LEFT.has(block.id)
  return (
    <Section block={block}>
      <Split
        side={left ? 'left' : 'right'}
        head={<><Rule className={s.rule} /><Heading block={block} /></>}
        text={<><Subtitle block={block} className={s.subtitle} /><Body block={block} /><Actions block={block} /></>}
        mediaClassName={s.media}
        textClassName={s.text}
        media={<>
          {main && <Frame slot={main} className={s.main}
            sizes="(max-width: 767px) 72vw, (max-width: 1023px) 45vw, 600px" />}
          {small && <Frame slot={small} framed className={s.small}
            sizes="(max-width: 767px) 40vw, (max-width: 1023px) 20vw, 240px" />}
        </>}
      />
    </Section>
  )
}
