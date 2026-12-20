import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Note, Rule, Subtitle, type BlockProps } from './parts'
import Split from './Split'
import shared from './shared.module.css'

/**
 * photo-left / photo-right: text 7/12, photo 5/12. The photo is cropped (focal) to the R06 frame:
 * photo_register placements are 495–505×600 on desktop and 344×420 on mobile (≈ 33:40).
 */
export default function PhotoSplit({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        wide
        side={block.composition === 'photo-left' ? 'left' : 'right'}
        head={<><Heading block={block} /><Subtitle block={block} /><Rule className={shared.splitRule} /></>}
        text={<><Body block={block} /><Note block={block} /><Actions block={block} /></>}
        media={photo && (
          <Frame slot={photo} ratio="33 / 40" sizes="(max-width: 767px) calc(100vw - 46px), (max-width: 1023px) 45vw, 515px" />
        )}
      />
    </Section>
  )
}
