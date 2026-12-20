import Section from '../components/Section'
import Photo from '../components/Photo'
import { getWorks } from '../content'
import { Actions, Body, Frame, Heading, type BlockProps } from './parts'
import Split from './Split'
import s from './BookHero.module.css'

// From the plan (L01: «три обложки J01–J03 веером») and the R06 library preview.
const FAN = ['J01', 'J02', 'J03']

/** L01 — book spread: H1 and text on the left; bookshelf photo with three real covers fanned over it. */
export default function BookHero({ block }: BlockProps) {
  const [shelf] = block.photos
  const covers = getWorks(FAN).filter((w) => w.cover)
  return (
    <Section block={block}>
      <Split
        side="right"
        head={<Heading block={block} />}
        text={<><Body block={block} className={s.body} /><Actions block={block} /></>}
        mediaClassName={s.media}
        media={<>
          {shelf && <Frame slot={shelf} className={s.shelf} ratio="6 / 5" priority={block.heading === 'H1'}
            sizes="(max-width: 767px) 75vw, (max-width: 1023px) 40vw, 500px" />}
          <div className={s.fan}>
            {covers.map((w) => (
              <div key={w.id} className={s.cover}>
                <Photo slot={w.cover!} alt={w.coverAlt ?? undefined} className={s.coverImg}
                  sizes="(max-width: 767px) 26vw, (max-width: 1023px) 14vw, 200px" />
              </div>
            ))}
          </div>
        </>}
      />
    </Section>
  )
}
