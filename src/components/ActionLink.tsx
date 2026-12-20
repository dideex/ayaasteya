import { Link } from 'react-router'
import type { Action } from '../content/types'
import styles from './ActionLink.module.css'

type Props = { action: Action; disabled?: never; label?: never; reason?: never }
  | { disabled: true; label: string; reason?: string; action?: never }

export default function ActionLink(props: Props) {
  if (props.disabled) {
    return (
      <span className={`${styles.action} ${styles.disabled}`} aria-disabled="true" title={props.reason}>
        {props.label}
      </span>
    )
  }
  return (
    <Link className={styles.action} to={props.action.route}>
      {props.action.label}<span className={styles.arrow} aria-hidden="true"> ↗</span>
    </Link>
  )
}
