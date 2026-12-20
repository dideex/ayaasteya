// Builds the filtered public payload src/content/site.json from the confidential plan/ package.
// Whitelist only: every output object is constructed field by field.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Action, Block, Composition, Page, Site, Tone, Work } from '../src/content/types'

/* eslint-disable @typescript-eslint/no-explicit-any */
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (p: string): any => JSON.parse(readFileSync(resolve(root, p), 'utf8'))

const copy = readJson('plan/WEBSITE_DEVELOPER_COPY_v0.4.json')
const layout = readJson('plan/block_layout.json')
const photos: { slot: string }[] = readJson('plan/photo_register.json')
const tokensCss = readFileSync(resolve(root, 'plan/design_tokens.css'), 'utf8')

const fail = (msg: string): never => {
  console.error(`build-content: ${msg}`)
  process.exit(1)
}

// hex -> token name
const toneByHex = new Map<string, Tone>()
for (const m of tokensCss.matchAll(/--([a-z-]+):\s*(#[0-9A-Fa-f]{6})\s*;/g)) {
  toneByHex.set(m[2].toUpperCase(), m[1] as Tone)
}

const compositionMap: Record<string, Composition> = {
  'R05 wall / C': 'wall',
  'R05 portrait': 'portrait-band',
  'R05 typographic pause': 'typographic-pause',
  'R05 montage': 'montage',
  'R05 meeting montage': 'meeting-montage',
  'R05 horizon': 'horizon',
}
const normComposition = (s: string): Composition => (compositionMap[s] ?? s) as Composition

const modules: any[] = copy.availability.modules
const activeModule = modules.find((m) => m.id === copy.availability.active_professional_module)
if (!activeModule) fail('active availability module not found')

const visibleSrcWorks: any[] = copy.works.filter((w: any) => w.card_visible_in_preview === true && w.locale === 'ru')
const visibleIds = new Set<string>(visibleSrcWorks.map((w) => w.id))

const buildActions = (actions: any[]): Action[] =>
  actions.filter((a) => a.enabled === true).map((a) => ({ label: a.label, route: a.route }))

function buildBlock(pageId: string, b: any): Block {
  const key = `R06_${pageId.toUpperCase()}_DESKTOP`
  const lay = layout[key]?.[b.id]
  if (!lay) fail(`no layout for ${key}/${b.id}`)
  const tone = toneByHex.get(String(lay[2]).toUpperCase())
  if (!tone) fail(`unknown tone ${lay[2]} for ${b.id}`)

  let body: string = b.body_markdown ?? ''
  if (b.availability_binding) {
    body = b.availability_variant === 'short' ? activeModule.short : activeModule.body_markdown
  }

  let note: string | null = null
  if (b.id === 'M08') note = copy.microcopy.states.emergency
  if (['T03', 'T04', 'T05', 'T06'].includes(b.id)) note = copy.microcopy.states.formats_in_development

  return {
    id: b.id,
    kind: b.kind,
    heading: b.heading,
    title: b.title,
    subtitle: b.subtitle ?? null,
    body,
    mobileBody: b.mobile_body_markdown ?? null,
    expandLabel: b.mobile_expand_label ?? null,
    actions: buildActions(b.actions ?? []),
    tone: tone as Tone,
    composition: normComposition(lay[3]),
    photos: photos.filter((p) => p.slot.startsWith(`${b.id}-P`)).map((p) => p.slot),
    workIds: (b.work_ids ?? []).filter((id: string) => visibleIds.has(id)),
    note,
  }
}

const pages: Page[] = copy.pages.map((p: any) => ({
  id: p.id,
  route: p.route,
  h1: p.h1,
  seo: { title: p.seo.title, description: p.seo.description },
  blocks: p.blocks.filter((b: any) => b.enabled_in_preview === true).map((b: any) => buildBlock(p.id, b)),
}))

const blockCount = pages.reduce((n, p) => n + p.blocks.length, 0)
if (blockCount !== 61) fail(`expected 61 blocks, got ${blockCount}`)

const works: Work[] = visibleSrcWorks.map((w) => ({
  id: w.id,
  slug: w.slug,
  route: w.route,
  title: w.title,
  subtitle: w.subtitle ?? null,
  authorship: w.authorship,
  type: w.type,
  collection: w.collection,
  excerpt: w.excerpt ?? null,
  annotation: w.annotation ?? null,
  authorIntro: w.author_intro ?? null,
  contents: w.contents ?? null,
  categories: [...(w.categories ?? [])],
  keywords: [...(w.keywords ?? [])],
  relatedIds: (w.related_ids ?? []).filter((id: string) => visibleIds.has(id)),
  availabilityLabel: w.availability_label,
  cover: ['J01', 'J02', 'J03'].includes(w.id) ? w.id : null,
  coverAlt: w.cover_alt ?? null,
  updatedAt: w.updated_at ?? null,
  seo: { title: w.seo.title, description: w.seo.description },
}))

const mc = copy.microcopy
const wt = copy.work_template

const site: Site = {
  siteName: copy.site_name,
  navigation: copy.navigation.map((n: any) => ({ id: n.id, label: n.label, route: n.route })),
  pages,
  works,
  workTemplate: {
    readingInvite: wt.reading_invite,
    unavailableInvite: wt.unavailable_invite,
    rights: wt.rights,
    actions: { related: wt.actions.related, back: wt.actions.back },
  },
  microcopy: {
    nav: { ...mc.nav },
    actions: { ...mc.actions },
    filters: {
      label: mc.filters.label,
      search_label: mc.filters.search_label,
      search_placeholder: mc.filters.search_placeholder,
      all: mc.filters.all,
      type: mc.filters.type,
      theme: mc.filters.theme,
      collection: mc.filters.collection,
      sort: mc.filters.sort,
      sort_default: mc.filters.sort_default,
      sort_new: mc.filters.sort_new,
      types: [...mc.filters.types],
      themes: [...mc.filters.themes],
      collections: [...mc.filters.collections],
    },
    states: { ...mc.states },
    error404: {
      h1: mc.error404.h1,
      body: mc.error404.body,
      primary: mc.error404.primary,
      secondary: mc.error404.secondary,
    },
    captions: { ...mc.captions },
  },
  footer: {
    signature: mc.footer.signature,
    line: mc.footer.line,
    rights: mc.footer.rights,
    contact: mc.footer.contact,
    library: mc.footer.library,
    privacy: { label: mc.footer.privacy_label, enabled: false },
    edition: { label: mc.footer.edition_link_label, enabled: false },
  },
}

// Footer links stay disabled regardless of source flags in R06.
if (mc.footer.privacy_enabled !== false || mc.footer.edition_link_enabled !== false) {
  fail('footer privacy/edition links must be disabled in R06')
}

const out = resolve(root, 'src/content/site.json')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(site, null, 2) + '\n')
console.log(`build-content: ${pages.length} pages, ${blockCount} blocks, ${works.length} works -> src/content/site.json`)
