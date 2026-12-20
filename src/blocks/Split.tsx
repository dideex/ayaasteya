import type { ReactNode } from 'react'
import { Inner, cx } from './parts'
import s from './Split.module.css'

/**
 * Two-column text/media layout used by photo splits and hero diptychs.
 * DOM order is semantic (head → text → media); on ≤767px CSS `order` lifts media above the text.
 * Desktop: text 5/12, media 6/12 with a 1-column offset (side = where the media sits); `narrow` → 6/12 + 4/12;
 * `wide` → text 7/12 + media 5/12.
 */
export default function Split({ side, narrow, wide, head, text, media, className, mediaClassName, textClassName }: {
  side: 'left' | 'right'
  /** narrow media: text 6/12, media 4/12 at the outer edge */
  narrow?: boolean
  /** R06 photo splits: text 7/12, media 5/12 (photo_register desktop placements x=80|865, w≈500) */
  wide?: boolean
  head: ReactNode
  text: ReactNode
  media: ReactNode
  className?: string
  mediaClassName?: string
  textClassName?: string
}) {
  return (
    <Inner className={cx(s.split, side === 'left' ? s.left : s.right, narrow && s.narrow, wide && s.wide, className)}>
      <div className={s.head}>{head}</div>
      <div className={cx(s.text, textClassName)}>{text}</div>
      <div className={cx(s.media, mediaClassName)}>{media}</div>
    </Inner>
  )
}
