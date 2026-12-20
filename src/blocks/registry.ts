import type { ComponentType } from 'react'
import type { Block, Composition } from '../content/types'
import ArtBlock from './ArtBlock'
import ArticleCards from './ArticleCards'
import BookHero from './BookHero'
import CardCollection from './CardCollection'
import Catalog from './Catalog'
import ContactHero from './ContactHero'
import Essay from './Essay'
import Facts from './Facts'
import Gallery from './Gallery'
import HeroPhoto from './HeroPhoto'
import HeroWall from './HeroWall'
import Horizon from './Horizon'
import MeetingMontage from './MeetingMontage'
import Montage from './Montage'
import PhotoSplit from './PhotoSplit'
import PortraitBand from './PortraitBand'
import PortraitDiptych from './PortraitDiptych'
import Principles from './Principles'
import Quote from './Quote'
import StatusBand from './StatusBand'
import TypographicPause from './TypographicPause'

export type BlockComponent = ComponentType<{ block: Block }>

const BY_COMPOSITION: Record<Exclude<Composition, 'portrait'>, BlockComponent> = {
  wall: HeroWall,
  'portrait-band': PortraitBand,
  'typographic-pause': TypographicPause,
  montage: Montage,
  'meeting-montage': MeetingMontage,
  horizon: Horizon,
  'photo-left': PhotoSplit,
  'photo-right': PhotoSplit,
  status: StatusBand,
  collection: CardCollection,
  articlecards: ArticleCards,
  catalog: Catalog,
  bookhero: BookHero,
  contacthero: ContactHero,
  art: ArtBlock,
  facts: Facts,
  quote: Quote,
  principles: Principles,
  hero: HeroPhoto,
  essay: Essay,
}

/** Dev guard for a block without a composition component: throws in dev/tests, renders nothing in production. */
export function UnknownBlock({ block }: { block: Block }) {
  if (import.meta.env.DEV) throw new Error(`No composition component for block ${block.id} (${block.composition})`)
  return null
}

/**
 * Composition first; `portrait` splits by kind (gallery → Gallery, else PortraitDiptych);
 * an essay carrying the availability status (C04) renders as a StatusBand.
 */
export function resolveBlock(block: Block): BlockComponent {
  if (block.composition === 'portrait') return block.kind === 'gallery' ? Gallery : PortraitDiptych
  if (block.composition === 'essay' && block.kind === 'status') return StatusBand
  return (BY_COMPOSITION as Record<string, BlockComponent | undefined>)[block.composition] ?? UnknownBlock
}
