import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

interface SiteJson {
  pages: { id: string; route: string; blocks: { id: string }[] }[]
  works: { route: string }[]
  microcopy: { error404: { h1: string }; nav: Record<string, string> }
}

// Read the generated public payload directly (same data src/routes.ts is built from).
export const site: SiteJson = JSON.parse(
  readFileSync(new URL('../../src/content/site.json', import.meta.url), 'utf8'),
)

export const pageRoutes = site.pages.map((p) => ({ path: p.route, id: p.id, blocks: p.blocks.map((b) => b.id) }))
export const workRoutes = site.works.map((w) => w.route)
/** 8 pages + 11 works = 19 real URLs; `/nope` is the 20th (404). */
export const realUrls = [...pageRoutes.map((p) => p.path), ...workRoutes]
export const notFoundUrl = '/nope'
export const allUrls = [...realUrls, notFoundUrl]
export const knownPaths = new Set(realUrls)

export const viewports = [1440, 768, 390, 320] as const
export const vp = (width: number) => ({ width, height: width >= 1024 ? 900 : width >= 768 ? 1024 : 844 })

/** Collects console errors, page errors and React hydration warnings. */
export function watchConsole(page: Page): string[] {
  const problems: string[] = []
  page.on('console', (m) => {
    const t = m.text()
    // failed sub-resources are reported via 'response' below (the 404 document itself is expected on /nope)
    if (m.type() === 'error' && t.startsWith('Failed to load resource')) return
    if (m.type() === 'error' || /hydrat/i.test(t)) problems.push(`[console.${m.type()}] ${t}`)
  })
  page.on('response', (r) => {
    if (r.status() >= 400 && r.request().resourceType() !== 'document') problems.push(`[http ${r.status()}] ${r.url()}`)
  })
  page.on('requestfailed', (r) => problems.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText ?? ''}`))
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))
  return problems
}

/** Wait until fonts are in and the client bundle has hydrated (React attaches props keys to DOM nodes). */
export async function settle(page: Page) {
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => {
    const el = document.querySelector('#root header')
    return !!el && Object.keys(el).some((k) => k.startsWith('__react'))
  })
}
