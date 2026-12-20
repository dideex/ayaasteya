import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Rule, type BlockProps } from './parts'
import Split from './Split'
import shared from './shared.module.css'

/** T07 — mandala block: heading, rule, text and two CTAs; square artwork photo on the right (R06: 495×495). */
export default function ArtBlock({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        side="right"
        wide
        head={<><Heading block={block} /><Rule className={shared.splitRule} /></>}
        text={<><Body block={block} /><Actions block={block} /></>}
        media={photo && <Frame slot={photo} ratio="1 / 1"
          sizes="(max-width: 767px) calc(100vw - 46px), (max-width: 1023px) 45vw, 515px" />}
      />
    </Section>
  )
}
