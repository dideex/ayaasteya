import { render, screen, within, fireEvent, cleanup, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Header from '../../src/components/Header'
import SkipLink from '../../src/components/SkipLink'
import Footer from '../../src/components/Footer'
import ExpandableText from '../../src/components/ExpandableText'
import ActionLink from '../../src/components/ActionLink'
import Section from '../../src/components/Section'
import Seo, { SeoContext } from '../../src/components/Seo'
import App from '../../src/App'
import { routes } from '../../src/routes'
import { site, getPage } from '../../src/content'

afterEach(cleanup)
const userEvent = { click: async (el: Element) => { fireEvent.click(el) } }
const wrap = (ui: React.ReactNode, path = '/') => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>)

describe('Header', () => {
  it('renders 8 nav links with labels', () => {
    wrap(<Header />)
    const nav = screen.getByRole('navigation', { name: /основная/i })
    const links = within(nav).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(site.navigation.map((n) => n.label))
  })
  it('marks current page', () => {
    wrap(<Header />, '/library')
    const nav = screen.getByRole('navigation', { name: /основная/i })
    expect(within(nav).getByRole('link', { name: 'Библиотека' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Главная' })).not.toHaveAttribute('aria-current')
  })
  it('brand links home', () => {
    wrap(<Header />, '/about')
    expect(screen.getByRole('link', { name: /NOBLE FOX\s*Ая Астея/ })).toHaveAttribute('href', '/')
  })
})

describe('SkipLink', () => {
  it('is first focusable', async () => {
    wrap(<><SkipLink /><Header /></>)
    const a = screen.getByText('Перейти к содержанию')
    const first = document.body.querySelector<HTMLElement>('a[href], button')
    expect(first).toBe(a)
    expect(a).toHaveAttribute('href', '#content')
  })
})

describe('MobileMenu', () => {
  it('opens, traps focus, closes on Escape with focus return', async () => {
    wrap(<Header />)
    const btn = screen.getByRole('button', { name: 'Открыть меню' })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(btn)
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toHaveAttribute('aria-expanded', 'true')
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getAllByRole('link')).toHaveLength(8)
    // focus trap spans the toggle (close button) + panel links:
    // shift-tab from the toggle wraps to the last link, tab from the last link wraps to the toggle
    const links = within(dialog).getAllByRole('link')
    const toggle = screen.getByRole('button', { name: 'Закрыть меню' })
    toggle.focus()
    fireEvent.keyDown(toggle, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(links[links.length - 1])
    fireEvent.keyDown(links[links.length - 1], { key: 'Tab' })
    expect(document.activeElement).toBe(toggle)
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Открыть меню' })).toHaveFocus()
  })
  it('closes on link click', async () => {
    wrap(<Header />)
    await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('link', { name: 'Контакты' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('closes on a link to the current route, focus back to the toggle', async () => {
    wrap(<Header />, '/contacts')
    await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('link', { name: 'Контакты' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Открыть меню' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })
  it('closes when the viewport leaves the mobile breakpoint (no stale inert / overflow)', async () => {
    let listener: ((e: { matches: boolean }) => void) | null = null
    const mql = {
      matches: true,
      addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => { listener = fn },
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('matchMedia', vi.fn(() => mql))
    try {
      const { container } = wrap(<><Header /><main data-testid="m">x</main></>)
      await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 1023px)')
      expect((container.querySelector('main') as HTMLElement).inert).toBe(true)
      expect(document.body.style.overflow).toBe('hidden')
      act(() => listener!({ matches: false }))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect((container.querySelector('main') as HTMLElement).inert).toBe(false)
      expect(document.body.style.overflow).toBe('')
      expect(mql.removeEventListener).toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('Footer', () => {
  it('renders text, disabled items are not links', () => {
    const { container } = wrap(<Footer />)
    expect(screen.getByText(site.footer.signature)).toBeInTheDocument()
    expect(screen.getByText(site.footer.line)).toBeInTheDocument()
    expect(screen.getByText(site.footer.rights)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Конфиденциальность' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'NOBLE FOXX' })).toBeNull()
    expect(screen.getByText('Конфиденциальность')).toHaveAttribute('aria-disabled', 'true')
    expect(container.innerHTML).not.toMatch(/mailto:|http/)
  })
})

describe('Footer nav', () => {
  it('has 8 page links', () => {
    wrap(<Footer />)
    const nav = screen.getByRole('navigation', { name: /подвале/i })
    expect(within(nav).getAllByRole('link').map((l) => l.textContent)).toEqual(site.navigation.map((n) => n.label))
  })
})

describe('ExpandableText', () => {
  it('toggles', async () => {
    render(<ExpandableText short="Кратко" full="Полный текст" expandLabel="Показать полностью" collapseLabel="Свернуть" />)
    expect(screen.getByText('Полный текст')).toBeInTheDocument()
    const b = screen.getByRole('button', { name: 'Показать полностью' })
    expect(b).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(b)
    expect(screen.getByRole('button', { name: 'Свернуть' })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('ActionLink / Section / Seo', () => {
  it('ActionLink', () => {
    wrap(<><ActionLink action={{ label: 'В библиотеку', route: '/library' }} /><ActionLink disabled label="Скоро" reason="нет" /></>)
    expect(screen.getByRole('link', { name: /В библиотеку/ })).toHaveAttribute('href', '/library')
    expect(screen.getByText('Скоро')).toHaveAttribute('aria-disabled', 'true')
  })
  it('Section', () => {
    const block = getPage('home').blocks[1]
    const { container } = render(<Section block={block}><h2 id={block.id + '-h'}>x</h2></Section>)
    const s = container.querySelector('section')!
    expect(s.id).toBe(block.id)
    expect(s.dataset.tone).toBe(block.tone)
    expect(s).toHaveAttribute('aria-labelledby', block.id + '-h')
  })
  it('Seo sets document meta', () => {
    render(<Seo title="T" description="D" />)
    expect(document.title).toBe('T')
    expect(document.querySelector('meta[name=description]')).toHaveAttribute('content', 'D')
  })
  it('Seo writes to collector', () => {
    const c: { title?: string; description?: string } = {}
    render(<SeoContext.Provider value={c}><Seo title="A" description="B" /></SeoContext.Provider>)
    expect(c).toEqual({ title: 'A', description: 'B' })
  })
})

describe('routes / App', () => {
  it('has 8 pages, 11 works, catch-all', () => {
    expect(routes.filter((r) => r.pageId)).toHaveLength(8)
    expect(routes.filter((r) => r.workSlug)).toHaveLength(11)
    expect(routes.at(-1)).toEqual({ path: '*' })
  })
  it('App renders shell', () => {
    wrap(<App />)
    expect(document.querySelector('main#content')).toHaveAttribute('tabindex', '-1')
    expect(screen.getByText('Перейти к содержанию')).toBeInTheDocument()
  })
})
