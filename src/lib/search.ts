import { site } from '../content'
import type { Work } from '../content/types'

export const normalize = (s: string): string =>
  s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim()

const haystack = (w: Work) =>
  normalize([w.title, w.subtitle, w.excerpt, w.annotation, ...w.keywords, ...w.categories].filter(Boolean).join(' '))

export function filterWorks(works: Work[], q: { text: string; type: string | 'all' }): Work[] {
  const text = normalize(q.text)
  return works.filter((w) =>
    (q.type === 'all' || w.categories[0] === q.type) && (!text || haystack(w).includes(text)))
}

export function availableTypes(works: Work[]): string[] {
  const present = new Set(works.map((w) => w.categories[0]))
  return site.microcopy.filters.types.filter((t) => present.has(t))
}
