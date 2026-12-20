import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Note, Rule, Subtitle, type BlockProps } from './parts'
import Split from './Split'
import shared from './shared.module.css'

/** photo-left / photo-right: text 5/12, photo 6/12 offset by one column; aspect-ratio from images.json. */
export default function PhotoSplit({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        side={block.composition === 'photo-left' ? 'left' : 'right'}
        head={<><Heading block={block} /><Subtitle block={block} /><Rule className={shared.splitRule} /></>}
        text={<><Body block={block} /><Note block={block} /><Actions block={block} /></>}
        media={photo && (
          <Frame slot={photo} sizes="(max-width: 767px) calc(100vw - 46px), (max-width: 1023px) 45vw, 616px" />
        )}
      />
    </Section>
  )
}
