import type { CSSProperties, ReactNode } from 'react'
import ActionLink from '../components/ActionLink'
import ExpandableText from '../components/ExpandableText'
import Photo from '../components/Photo'
import images from '../content/images.json'
import { site } from '../content'
import type { Block } from '../content/types'
import { Markdown } from '../lib/markdown'
import { typograph } from '../lib/typography'
import s from './shared.module.css'

export type BlockProps = { block: Block }

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')

const LEVEL = { H1: s.h1, H2: s.h2, H3: s.h3 } as const

/** Block heading: tag from block.heading, id for the section's aria-labelledby. */
export function Heading({ block, className, children }: { block: Block; className?: string; children?: ReactNode }) {
  const Tag = block.heading.toLowerCase() as 'h1' | 'h2' | 'h3'
  return (
    <Tag id={block.id + '-h'} className={cx(LEVEL[block.heading], className)}>
      {children ?? typograph(block.title)}
    </Tag>
  )
}

export function Subtitle({ block, className }: { block: Block; className?: string }) {
  if (!block.subtitle) return null
  return <p className={cx(s.subtitle, className)}>{typograph(block.subtitle)}</p>
}

/** Body text; uses the mobile short variant + expand toggle when the block has one (full text stays in DOM). */
export function Body({ block, className }: { block: Block; className?: string }) {
  const { actions } = site.microcopy
  return (
    <div className={cx(s.body, className)} data-body="">
      {block.mobileBody ? (
        <ExpandableText
          full={block.body}
          short={block.mobileBody}
          expandLabel={block.expandLabel ?? actions.expand}
          collapseLabel={actions.collapse}
        />
      ) : (
        <Markdown source={block.body} />
      )}
    </div>
  )
}

export function Note({ block, className }: { block: Block; className?: string }) {
  if (!block.note) return null
  return <p className={cx(s.note, className)}>{typograph(block.note)}</p>
}

export function Actions({ block, className }: { block: Block; className?: string }) {
  if (!block.actions.length) return null
  return (
    <div className={cx(s.actions, className)}>
      {block.actions.map((a) => <ActionLink key={a.route + a.label} action={a} />)}
    </div>
  )
}

/** Decorative horizontal rule (presentation only). */
export const Rule = ({ className }: { className?: string }) => <div className={cx(s.rule, className)} aria-hidden="true" />

type Entry = { w: number; h: number }
const manifest = images as unknown as Record<string, Entry>

/** Photo in a frame whose aspect-ratio follows images.json (or an explicit ratio for crops). */
export function Frame({ slot, sizes, className, priority, ratio, framed }: {
  slot: string; sizes: string; className?: string; priority?: boolean; ratio?: string; framed?: boolean
}) {
  const e = manifest[slot]
  const style: CSSProperties = { aspectRatio: ratio ?? (e ? `${e.w} / ${e.h}` : undefined) }
  return (
    <div className={cx(s.frame, framed && s.framed, className)} style={style}>
      <Photo slot={slot} sizes={sizes} priority={priority} className={s.fill} />
    </div>
  )
}

/** Section intro used by card blocks: heading, text, optional CTAs. */
export function Intro({ block }: { block: Block }) {
  return (
    <div className={s.intro}>
      <Heading block={block} />
      <Body block={block} className={s.introBody} />
      <Actions block={block} />
    </div>
  )
}

/** Inner 12-column grid limited to 1280px. */
export const Inner = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cx(s.inner, className)}>{children}</div>
)
