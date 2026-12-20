import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Rule, Subtitle, type BlockProps } from './parts'
import Split from './Split'
import s from './HeroPhoto.module.css'

/** P01 — strict hero: rule, H1, italic subtitle, text and CTA; single portrait on the right. */
export default function HeroPhoto({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block}>
      <Split
        side="right"
        narrow
        head={<><Rule className={s.rule} /><Heading block={block} /></>}
        text={<><Subtitle block={block} className={s.subtitle} /><Body block={block} /><Actions block={block} /></>}
        media={photo && <Frame slot={photo} priority={block.heading === 'H1'}
          sizes="(max-width: 767px) calc(100vw - 46px), (max-width: 1023px) 45vw, 500px" />}
      />
    </Section>
  )
}
