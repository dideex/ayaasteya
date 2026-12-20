import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Markdown } from '../../src/lib/markdown'
import { typograph } from '../../src/lib/typography'
import { getPage } from '../../src/content'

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
