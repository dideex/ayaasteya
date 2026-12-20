import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { site } from '../../src/content'

const scrollTo = vi.fn()
beforeEach(() => { scrollTo.mockClear(); vi.stubGlobal('scrollTo', scrollTo) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('pages', () => {
  for (const page of site.pages) {
    it(`renders ${page.route}`, async () => {
      at(page.route)
      const h1s = screen.getAllByRole('heading', { level: 1 })
      expect(h1s).toHaveLength(1)
      expect(h1s[0].textContent).toBe(page.h1)
      const ids = Array.from(document.querySelectorAll('main > section')).map((s) => s.id)
      expect(ids).toEqual(page.blocks.map((b) => b.id))
      await waitFor(() => expect(document.title).toBe(page.seo.title))
    })
  }
  for (const page of site.pages) {
    it(`${page.route}: first section image is the single priority (LCP) image`, () => {
      at(page.route)
      const first = document.querySelector('main section img')!
      expect(first).not.toHaveAttribute('loading', 'lazy')
      expect(first).toHaveAttribute('fetchpriority', 'high')
      expect(document.querySelectorAll('img[fetchpriority="high"]')).toHaveLength(1)
    })
  }
  it('renders 404', async () => {
    at('/nope')
    const m = site.microcopy.error404
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(m.h1)
    expect(screen.getByText(m.body)).toBeTruthy()
    expect(screen.getByRole('link', { name: new RegExp(m.primary) })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: new RegExp(m.secondary) })).toHaveAttribute('href', '/library')
    await waitFor(() => expect(document.title).toBe(`${m.h1} | ${site.siteName}`))
  })
  it('does not scroll on mount', () => {
    at('/')
    expect(scrollTo).not.toHaveBeenCalled()
  })
  it('scrolls and focuses #content on route change', async () => {
    at('/')
    const link = screen.getAllByRole('link', { name: 'Библиотека' })[0]
    link.click()
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 0))
    expect(document.activeElement).toBe(document.getElementById('content'))
  })
})
