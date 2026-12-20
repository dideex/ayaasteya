import { render, screen, cleanup, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { site } from '../../src/content'

beforeEach(() => { vi.stubGlobal('scrollTo', vi.fn()) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const at = (p: string) => render(<MemoryRouter initialEntries={[p]}><App /></MemoryRouter>)
const f = site.microcopy.filters
const cards = () => document.querySelectorAll('#L05 article')

describe('catalog', () => {
  it('has search, filters, counter', () => {
    at('/library')
    const form = screen.getByRole('search')
    expect(within(form).getByLabelText(f.search_label)).toHaveAttribute('placeholder', f.search_placeholder)
    expect(screen.getByRole('button', { name: f.all })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Журналы' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Найдено: 11')).toHaveAttribute('aria-live', 'polite')
    expect(cards()).toHaveLength(11)
  })
  it('flips aria-pressed on chip click', () => {
    at('/library')
    const all = screen.getByRole('button', { name: f.all })
    const mags = screen.getByRole('button', { name: 'Журналы' })
    fireEvent.click(mags)
    expect(mags).toHaveAttribute('aria-pressed', 'true')
    expect(all).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(mags).toHaveAttribute('aria-pressed', 'false')
  })
  it('filters on input and type, empty state resets', () => {
    at('/library')
    fireEvent.click(screen.getByRole('button', { name: 'Статьи' }))
    expect(cards()).toHaveLength(6)
    fireEvent.click(screen.getByRole('button', { name: f.all }))
    fireEvent.change(screen.getByLabelText(f.search_label), { target: { value: 'zzz' } })
    expect(screen.getByText(site.microcopy.states.empty_search)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: site.microcopy.actions.reset }))
    expect(cards()).toHaveLength(11)
    expect(screen.getByText('Найдено: 11')).toBeTruthy()
  })
})

describe('work page', () => {
  it('renders autoportrait', () => {
    at('/library/autoportrait')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Автопортрет')
    expect(document.querySelector('main img')).toBeTruthy()
    expect(screen.getAllByText(/В подготовке/).length).toBeGreaterThan(0)
    expect(screen.getByText(site.workTemplate.unavailableInvite)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Другие произведения' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /К библиотеке/ })).toHaveAttribute('href', '/library')
    const crumb = screen.getByRole('navigation', { name: 'Навигационная цепочка' })
    expect(within(crumb).getByRole('link', { name: site.microcopy.nav.library })).toHaveAttribute('href', '/library')
    const rel = document.querySelector('[data-related]')!
    expect(rel.querySelector('a[href="/library/noble-fox-philosophy"]')).toBeTruthy()
    const text = document.body.textContent!
    for (const bad of ['Читать', 'Скачать издание', 'Слушать']) expect(text).not.toContain(bad)
  })
  it('404 for hidden J06', () => {
    at('/library/library-guide')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(site.microcopy.error404.h1)
  })
})
