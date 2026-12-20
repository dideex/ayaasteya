import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './MeetingMontage.module.css'

/** H07 — chamber meeting montage: H2, small portrait left, text with italic inset, large framed photo right. */
export default function MeetingMontage({ block }: BlockProps) {
  const [small, large] = block.photos
  return (
    <Section block={block}>
      <Inner className={s.grid}>
        <Heading block={block} className={s.title} />
        <div className={s.text}>
          <Body block={block} />
          <Actions block={block} />
        </div>
        {/* desktop: display:contents, both photos are grid items; mobile: one overlapping montage */}
        <div className={s.media}>
          {large && <Frame slot={large} framed className={s.large}
            sizes="(max-width: 767px) 80vw, (max-width: 1023px) 40vw, 450px" />}
          {small && <Frame slot={small} framed className={s.small}
            sizes="(max-width: 767px) 42vw, (max-width: 1023px) 30vw, 300px" />}
        </div>
      </Inner>
    </Section>
  )
}
