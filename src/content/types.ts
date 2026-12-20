export type Tone =
  | 'ivory' | 'paper' | 'ink' | 'burgundy' | 'sage' | 'graphite'
  | 'tobacco' | 'deep-green' | 'mist' | 'copper' | 'pale'

export type Composition =
  | 'wall' | 'portrait-band' | 'typographic-pause' | 'montage' | 'meeting-montage' | 'horizon'
  | 'portrait' | 'hero' | 'essay' | 'photo-left' | 'photo-right' | 'quote' | 'principles' | 'status'
  | 'facts' | 'collection' | 'articlecards' | 'catalog' | 'bookhero' | 'contacthero' | 'art'

export interface Action { label: string; route: string }

export interface Block {
  id: string
  kind: string
  heading: 'H1' | 'H2' | 'H3'
  title: string
  subtitle: string | null
  body: string
  mobileBody: string | null
  expandLabel: string | null
  actions: Action[]
  tone: Tone
  composition: Composition
  photos: string[]
  workIds: string[]
  note: string | null
}

export interface Page {
  id: string
  route: string
  h1: string
  seo: { title: string; description: string }
  blocks: Block[]
}

export interface Work {
  id: string
  slug: string
  route: string
  title: string
  subtitle: string | null
  authorship: string
  type: string
  collection: string
  excerpt: string | null
  annotation: string | null
  authorIntro: string | null
  contents: string | null
  categories: string[]
  keywords: string[]
  relatedIds: string[]
  availabilityLabel: string
  cover: string | null
  coverAlt: string | null
  updatedAt: string | null
  seo: { title: string; description: string }
}

export interface NavItem { id: string; label: string; route: string }

export interface WorkTemplate {
  readingInvite: string
  unavailableInvite: string
  rights: string
  actions: { related: string; back: string }
}

export interface Microcopy {
  nav: Record<string, string>
  actions: Record<string, string>
  filters: {
    label: string; search_label: string; search_placeholder: string; all: string
    type: string; theme: string; collection: string; sort: string
    sort_default: string; sort_new: string
    types: string[]; themes: string[]; collections: string[]
  }
  states: Record<string, string>
  error404: { h1: string; body: string; primary: string; secondary: string }
  captions: Record<string, string | null>
}

export interface FooterLink { label: string; enabled: false }

export interface Footer {
  signature: string
  line: string
  rights: string
  contact: string
  library: string
  privacy: FooterLink
  edition: FooterLink
}

export interface Site {
  siteName: string
  navigation: NavItem[]
  pages: Page[]
  works: Work[]
  workTemplate: WorkTemplate
  microcopy: Microcopy
  footer: Footer
}
