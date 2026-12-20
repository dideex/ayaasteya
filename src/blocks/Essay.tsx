import type { ReactNode } from 'react'
import Section from '../components/Section'
import type { Block } from '../content/types'
import { Actions, Body, Heading, Inner, Note, Rule, cx, type BlockProps } from './parts'
import s from './Essay.module.css'

/** Split editorial layout: rule, heading left (5/12), text right (7/12, ≤735px). Shared with Facts. */
export function EssaySplit({ block, className, children }: { block: Block; className?: string; children: ReactNode }) {
  return (
    <Section block={block}>
      <Inner className={cx(s.essay, className)}>
        <Rule className={s.rule} />
        <Heading block={block} className={s.title} />
        <div className={s.text}>{children}</div>
      </Inner>
    </Section>
  )
}

/**
 * Editorial essay (paragraphs stacked as in the previews, M02 included).
 * kind 'quote' → first paragraph as an italic lead; notes (T03/T04 formats, M08 emergency) under the text.
 */
export default function Essay({ block }: BlockProps) {
  return (
    <EssaySplit block={block} className={cx(block.kind === 'quote' && s.lead)}>
      <Body block={block} />
      <Note block={block} />
      <Actions block={block} />
    </EssaySplit>
  )
}
