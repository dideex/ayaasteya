import { Actions, Body, type BlockProps } from './parts'
import { EssaySplit } from './Essay'

/** A04 — facts field: same split rhythm as the essay (rule, heading left, factual text right). */
export default function Facts({ block }: BlockProps) {
  return (
    <EssaySplit block={block}>
      <Body block={block} />
      <Actions block={block} />
    </EssaySplit>
  )
}
