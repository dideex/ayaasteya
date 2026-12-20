import Section from '../components/Section'
import { Actions, Body, Frame, Heading, Inner, type BlockProps } from './parts'
import s from './Montage.module.css'

/** H06 — cinematic montage: tall photo bleeding left (R06 desktop 620×980, mobile 3:4), framed square overlay, heading plate, four H3 arts. */
export default function Montage({ block }: BlockProps) {
  const [main, square] = block.photos
  return (
    <Section block={block} className={s.montage}>
      <Inner className={s.grid}>
        {/* heading on its own opaque field that overlaps the photo's right edge; no text on the photo itself */}
        <div className={s.plate} data-plate="">
          <Heading block={block} />
        </div>
        <div className={s.text}>
          <Body block={block} />
          <Actions block={block} />
        </div>
        <div className={s.media}>
          {main && <Frame slot={main} className={s.main} ratio="31 / 49"
            sizes="(max-width: 767px) 80vw, (max-width: 1023px) 50vw, 620px" />}
          {square && <Frame slot={square} framed className={s.square} ratio="1 / 1"
            sizes="(max-width: 767px) 42vw, (max-width: 1023px) 24vw, 350px" />}
        </div>
      </Inner>
    </Section>
  )
}
