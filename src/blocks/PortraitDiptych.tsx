import Section from '../components/Section'
import images from '../content/images.json'
import { Actions, Body, Frame, Heading, Rule, Subtitle, type BlockProps } from './parts'
import Split from './Split'
import s from './PortraitDiptych.module.css'

// From the R06 previews (no data field): /philosophy and /studio open with the photo on the left.
const PHOTO_LEFT = new Set(['F01', 'T01'])

/** Page-opening portrait diptych: rule + H1, subtitle, text; large photo with a small framed overlay. */
export default function PortraitDiptych({ block }: BlockProps) {
  const [main, small] = block.photos
  // a landscape artwork in the small 3:4 card is shown whole on the paper mount (R06 /studio T01), not cropped
  const dims = small ? (images as Record<string, { w: number; h: number }>)[small] : undefined
  const smallContain = !!dims && dims.w > dims.h
  const left = PHOTO_LEFT.has(block.id)
  // the page-opening diptych (H1) carries the LCP photo: load it eagerly with high priority
  const first = block.heading === 'H1'
  return (
    <Section block={block}>
      <Split
        side={left ? 'left' : 'right'}
        head={<><Rule className={s.rule} /><Heading block={block} /></>}
        text={<><Subtitle block={block} className={s.subtitle} /><Body block={block} /><Actions block={block} /></>}
        mediaClassName={s.media}
        textClassName={s.text}
        media={<>
          {main && <Frame slot={main} ratio="3 / 4" className={s.main} priority={first}
            sizes="(max-width: 767px) 72vw, (max-width: 1023px) 45vw, 600px" />}
          {small && <Frame slot={small} ratio="3 / 4" framed className={smallContain ? `${s.small} ${s.contain}` : s.small}
            sizes="(max-width: 767px) 40vw, (max-width: 1023px) 20vw, 240px" />}
        </>}
      />
    </Section>
  )
}
