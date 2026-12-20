import { Link } from 'react-router'
import Cover from '../components/Cover'
import type { Work } from '../content/types'
import { typograph } from '../lib/typography'
import { cx } from './parts'
import s from './WorkCard.module.css'

const SINGULAR: Record<string, string> = { 'Журналы': 'Журнал', 'Статьи': 'Статья' }

/** Type label from the first category: «Журналы» → «Журнал», «Статьи» → «Статья». */
export function typeLabel(work: Work): string {
  const c = work.categories[0] ?? ''
  return SINGULAR[c] ?? c
}

/**
 * Work card: one link per card (the title), stretched over the whole card.
 * `cover` shows the real cover or the typographic plate; `text` shows the short description.
 */
export default function WorkCard({ work, cover = false, text = false, coverSizes, className }: {
  work: Work; cover?: boolean; text?: boolean; coverSizes?: string; className?: string
}) {
  const description = work.excerpt ?? work.annotation
  return (
    <article className={cx(s.card, className)}>
      {cover && <div className={s.cover}><Cover work={work} sizes={coverSizes} /></div>}
      <p className={s.type}>{typeLabel(work)}</p>
      <h3 className={s.title}>
        <Link to={work.route} className={s.link}>{typograph(work.title)}</Link>
      </h3>
      {text && description && <p className={s.text}>{typograph(description)}</p>}
      <p className={s.status}>{work.availabilityLabel}</p>
    </article>
  )
}
