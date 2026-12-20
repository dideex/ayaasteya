import type { Work } from '../content/types'
import Photo from './Photo'
import styles from './Cover.module.css'

const PLATE: Record<string, string> = { J04: styles.ink, J05: styles.sage }

// Works without a cover other than J04/J05 (articles) render nothing.
export default function Cover({ work, sizes = '(max-width:767px) 90vw, 420px' }: { work: Work; sizes?: string }) {
  if (work.cover) {
    return (
      <div className={styles.cover}>
        <Photo slot={work.cover} sizes={sizes} className={styles.img} alt={work.coverAlt ?? undefined} />
      </div>
    )
  }
  const tone = PLATE[work.id]
  if (!tone) return null
  return (
    <div className={`${styles.plate} ${tone}`}>
      <span className={styles.brand}>NOBLE FOX</span>
      <span className={styles.title}>{work.title}</span>
      <span className={styles.note}>Обложка в подготовке</span>
    </div>
  )
}
