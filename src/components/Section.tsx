import type { ElementType, ReactNode } from 'react'
import type { Block } from '../content/types'
import styles from './Section.module.css'

export default function Section({ block, as: Tag = 'section', className, children }: {
  block: Block; as?: ElementType; className?: string; children?: ReactNode
}) {
  return (
    <Tag
      id={block.id}
      data-tone={block.tone}
      aria-labelledby={block.id + '-h'}
      className={className ? `${styles.section} ${className}` : styles.section}
    >
      {children}
    </Tag>
  )
}
