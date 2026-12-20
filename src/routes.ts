import { site, visibleWorks } from './content'

export interface AppRoute { path: string; pageId?: string; workSlug?: string }

export const routes: AppRoute[] = [
  ...site.pages.map((p) => ({ path: p.route, pageId: p.id })),
  ...visibleWorks.map((w) => ({ path: w.route, workSlug: w.slug })),
  { path: '*' },
]
