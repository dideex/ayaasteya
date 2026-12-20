import type { Work } from '../content/types'
import Photo from './Photo'
import styles from './Cover.module.css'

const PLATE: Record<string, string> = { J04: styles.ink, J05: styles.sage }

// Works without a cover other than J04/J05 (articles) render nothing.
// `priority`: the cover is the page's LCP image (WorkPage header) → eager + fetchpriority=high.
export default function Cover({ work, sizes = '(max-width:767px) 90vw, 420px', priority = false }: {
  work: Work; sizes?: string; priority?: boolean
}) {
  if (work.cover) {
    return (
      <div className={styles.cover}>
        <Photo slot={work.cover} sizes={sizes} priority={priority} className={styles.img} alt={work.coverAlt ?? undefined} />
      </div>
    )
  }
  const tone = PLATE[work.id]
  if (!tone) return null
  // Decorative typographic plate: the card/page title next to it already names the work, so screen readers skip it.
  return (
    <div className={`${styles.plate} ${tone}`} aria-hidden="true" data-plate="">
      <span className={styles.brand}>NOBLE FOX</span>
      <span className={styles.title}>{work.title}</span>
      <span className={styles.note}>Обложка в подготовке</span>
    </div>
  )
}
