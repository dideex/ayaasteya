import data from './site.json'
import type { Page, Site, Work } from './types'

export const site = data as unknown as Site

export function getPage(id: string): Page {
  const page = site.pages.find((p) => p.id === id)
  if (!page) throw new Error(`Unknown page: ${id}`)
  return page
}

export function getWorkBySlug(slug: string): Work | undefined {
  return site.works.find((w) => w.slug === slug)
}

export function getWorks(ids: string[]): Work[] {
  return ids.flatMap((id) => site.works.filter((w) => w.id === id))
}

export const visibleWorks: Work[] = site.works
