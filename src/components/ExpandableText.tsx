import { useId, useState } from 'react'
import { Markdown } from '../lib/markdown'
import styles from './ExpandableText.module.css'

interface Props { full: string; short: string; expandLabel: string; collapseLabel: string }

// Desktop shows `full`; on <=767px `short` + toggle, `full` hidden until expanded (CSS-driven, SSR-safe).
export default function ExpandableText({ full, short, expandLabel, collapseLabel }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={`${styles.root} ${open ? styles.open : ''}`}>
      <div className={styles.short}><Markdown source={short} /></div>
      <div className={styles.full} id={id}><Markdown source={full} /></div>
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? collapseLabel : expandLabel}
      </button>
    </div>
  )
}
