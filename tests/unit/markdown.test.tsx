import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Markdown } from '../../src/lib/markdown'
import { typograph } from '../../src/lib/typography'
import { getPage, site } from '../../src/content'

const NB = '\u00A0'
const block = (p: string, id: string) => getPage(p).blocks.find((b) => b.id === id)!.body

describe('typograph', () => {
  it('binds short prepositions', () => {
    expect(typograph('Я в Москве')).toBe(`Я в${NB}Москве`)
  })
  it('binds dash', () => {
    expect(typograph('мир — это')).toBe(`мир${NB}— это`)
  })
  it('handles consecutive short words and case', () => {
    expect(typograph('и в Москве')).toBe(`и${NB}в${NB}Москве`)
    expect(typograph('На столе')).toBe(`На${NB}столе`)
  })
  it('does not touch word endings', () => {
    expect(typograph('как мир')).toBe('как мир')
  })
  it('is idempotent', () => {
    const s = typograph('Я не знаю — и в Москве «по»  дому')
    expect(typograph(s)).toBe(s)
  })
})

describe('Markdown', () => {
  it('renders list F03', () => {
    const { container } = render(<Markdown source={block('philosophy', 'F03')} />)
    expect(container.querySelectorAll('ul')).toHaveLength(1)
    expect(container.querySelectorAll('li')).toHaveLength(8)
    expect(container.querySelectorAll('strong')).toHaveLength(8)
  })
  it('renders paragraphs M02', () => {
    const { container } = render(<Markdown source={block('meeting', 'M02')} />)
    expect(container.querySelectorAll('p')).toHaveLength(4)
  })
  it('escapes html', () => {
    const { container } = render(<Markdown source={'<script>alert(1)</script>'} />)
    expect(container.querySelector('script')).toBeNull()
    expect(container.textContent).toContain('<script>')
  })
  it('inline has no p; italic; unmatched literal; links as text', () => {
    const { container } = render(<Markdown inline source={'a *b* **c** ** [x](y)'} />)
    expect(container.querySelector('p')).toBeNull()
    expect(container.querySelector('em')?.textContent).toBe('b')
    expect(container.querySelector('strong')?.textContent).toBe('c')
    expect(container.querySelector('a')).toBeNull()
    expect(container.textContent).toContain('** [x](y)')
  })
  it('applies typograph to text nodes', () => {
    const { container } = render(<Markdown source={'Я в Москве'} />)
    expect(container.textContent).toBe(`Я в${NB}Москве`)
  })
})

describe('Markdown real content', () => {
  it('P10: ol with 11 li then p', () => {
    const { container } = render(<Markdown source={block('psychology', 'P10')} />)
    expect(container.querySelectorAll('ol > li')).toHaveLength(11)
    expect(container.querySelectorAll('p')).toHaveLength(1)
    expect(container.lastElementChild?.tagName).toBe('P')
  })
  it('H06: 4 h3', () => {
    const { container } = render(<Markdown source={block('home', 'H06')} />)
    expect(container.querySelectorAll('h3')).toHaveLength(4)
  })
  it('H07: blockquote', () => {
    const { container } = render(<Markdown source={block('home', 'H07')} />)
    expect(container.querySelectorAll('blockquote')).toHaveLength(1)
  })
  it('single newline becomes br (block and inline)', () => {
    const w = site.works.find((x) => /[^\n]\n[^\n]/.test(x.authorIntro ?? ''))!
    const a = render(<Markdown source={w.authorIntro!} />).container
    expect(a.querySelectorAll('br').length).toBeGreaterThan(0)
    const b = render(<Markdown inline source={'a\nb'} />).container
    expect(b.querySelectorAll('br')).toHaveLength(1)
  })
  it('content scan: no raw markers', () => {
    const sources: string[] = []
    for (const p of site.pages)
      for (const b of p.blocks) sources.push(b.body, ...(b.mobileBody ? [b.mobileBody] : []))
    for (const w of site.works)
      for (const v of [w.annotation, w.excerpt, w.authorIntro, w.contents]) if (v) sources.push(v)
    expect(sources.length).toBeGreaterThan(50)
    for (const src of sources) {
      const { container, unmount } = render(<Markdown source={src} />)
      expect(container.textContent).not.toContain('### ')
      expect(container.textContent).not.toMatch(/^> /m)
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode())
        expect(n.textContent).not.toMatch(/^\d+\. /)
      unmount()
    }
  })
})
