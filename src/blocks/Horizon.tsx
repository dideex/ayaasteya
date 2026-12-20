import Section from '../components/Section'
import { Markdown } from '../lib/markdown'
import { Actions, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './Horizon.module.css'

/** H08 — horizon: H2 and a large italic phrase on IVORY; framed sea photo on a MIST field to the right. */
export default function Horizon({ block }: BlockProps) {
  const [photo] = block.photos
  return (
    <Section block={block} className={s.horizon}>
      <Inner className={s.grid}>
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          <blockquote className={s.quote}><Markdown source={block.body} /></blockquote>
          <Actions block={block} />
        </div>
        {photo && <Frame slot={photo} framed className={s.media}
          sizes="(max-width: 767px) 80vw, (max-width: 1023px) 45vw, 500px" />}
      </Inner>
    </Section>
  )
}
