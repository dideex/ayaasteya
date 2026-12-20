import { render, cleanup, within, fireEvent } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { resolveBlock, UnknownBlock } from '../../src/blocks/registry'
import HeroWall from '../../src/blocks/HeroWall'
import StatusBand from '../../src/blocks/StatusBand'
import Gallery from '../../src/blocks/Gallery'
import PortraitDiptych from '../../src/blocks/PortraitDiptych'
import Essay from '../../src/blocks/Essay'
import { site } from '../../src/content'
import type { Block } from '../../src/content/types'

afterEach(cleanup)

const wrap = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const blocks = site.pages.flatMap((p) => p.blocks)
const byId = (id: string): Block => {
  const b = blocks.find((x) => x.id === id)
  if (!b) throw new Error(id)
  return b
}
const renderBlock = (id: string) => {
  const b = byId(id)
  const C = resolveBlock(b)
  const utils = wrap(<C block={b} />)
  const section = utils.container.querySelector<HTMLElement>(`section#${id}`)!
  return { ...utils, section }
}

describe('registry', () => {
  it('has 61 blocks', () => {
    expect(blocks).toHaveLength(61)
  })

  it.each(blocks.map((b) => [b.id, b] as const))('%s resolves, renders section and heading', (_id, b) => {
    const C = resolveBlock(b)
    expect(C).not.toBe(UnknownBlock)
    const { container } = wrap(<C block={b} />)
    const section = container.querySelector(`section#${b.id}`)
    expect(section).not.toBeNull()
    expect(section).toHaveAttribute('aria-labelledby', `${b.id}-h`)
    const h = container.querySelector(`#${b.id}-h`)
    expect(h?.tagName).toBe(b.heading)
    container.querySelectorAll('img').forEach((img) => expect(img.getAttribute('alt')?.trim()).toBeTruthy())
    container.querySelectorAll('a').forEach((a) => {
      expect(['Читать', 'Скачать издание', 'Слушать']).not.toContain(a.textContent?.replace('↗', '').trim())
      expect(a.getAttribute('href') ?? '').not.toMatch(/^(https?:|mailto:|tel:)/)
    })
  })

  it('portrait: gallery → Gallery, other kinds → PortraitDiptych', () => {
    expect(resolveBlock(byId('T08'))).toBe(Gallery)
    expect(resolveBlock(byId('A01'))).toBe(PortraitDiptych)
    expect(resolveBlock(byId('M01'))).toBe(PortraitDiptych)
  })

  it('C04 renders as a split essay with availability text and CTA (R6: preview wins)', () => {
    expect(resolveBlock(byId('C04'))).toBe(Essay)
    expect(resolveBlock(byId('C02'))).toBe(Essay)
    const { section } = renderBlock('C04')
    expect(section).toHaveTextContent('Запись на индивидуальные консультации пока не открыта.')
    expect(within(section).getByRole('link', { name: /Актуальный статус практики/ })).toHaveAttribute('href', '/meeting')
  })
  it('status composition → StatusBand', () => {
    expect(resolveBlock(byId('H04S'))).toBe(StatusBand)
  })

  it('wall → HeroWall', () => {
    expect(resolveBlock(byId('H01'))).toBe(HeroWall)
  })

  it('UnknownBlock throws in dev/test', () => {
    const bad = { ...byId('C02'), composition: 'nope' } as unknown as Block
    expect(resolveBlock(bad)).toBe(UnknownBlock)
    expect(() => render(<UnknownBlock block={bad} />)).toThrow(/C02/)
  })

  it.each(site.pages.map((p) => [p.id, p] as const))('page %s renders exactly one h1', (_id, p) => {
    const { container } = wrap(<>{p.blocks.map((b) => { const C = resolveBlock(b); return <C key={b.id} block={b} /> })}</>)
    expect(container.querySelectorAll('h1')).toHaveLength(1)
  })
})

describe('HeroWall', () => {
  it('h1 with second word in <em>, CTA links, first photo priority only', () => {
    const { section } = renderBlock('H01')
    const h1 = section.querySelector('h1')!
    expect(h1.textContent?.replace(/\s+/g, ' ').trim()).toBe('Искусство жить')
    expect(h1.querySelector('em')?.textContent).toBe('жить')
    expect(within(section).getByRole('link', { name: /Познакомиться с автором/ })).toHaveAttribute('href', '/about')
    expect(within(section).getByRole('link', { name: /Исследовать библиотеку/ })).toHaveAttribute('href', '/library')
    const imgs = section.querySelectorAll('img')
    expect(imgs).toHaveLength(2)
    expect(imgs[0]).toHaveAttribute('fetchpriority', 'high')
    expect(imgs[0]).not.toHaveAttribute('loading')
    expect(imgs[1]).toHaveAttribute('loading', 'lazy')
  })
})

describe('priority', () => {
  it('one priority image per page, only in the page-opening H1 block (its main photo)', () => {
    const { container } = wrap(<>{blocks.map((b) => { const C = resolveBlock(b); return <C key={b.id} block={b} /> })}</>)
    const high = Array.from(container.querySelectorAll('img[fetchpriority="high"]'))
    const h1Blocks = blocks.filter((b) => b.heading === 'H1')
    expect(h1Blocks).toHaveLength(8)
    expect(high).toHaveLength(h1Blocks.length)
    expect(high.map((img) => img.closest('section')?.id)).toEqual(h1Blocks.map((b) => b.id))
    expect(high.map((img) => img.getAttribute('src'))).toEqual(h1Blocks.map((b) => expect.stringContaining(`${b.photos[0]}-`)))
  })
})

describe('StatusBand', () => {
  it('H04S shows closed booking text and CTA', () => {
    const { section } = renderBlock('H04S')
    expect(section).toHaveTextContent('Запись на индивидуальные консультации пока не открыта.')
    expect(within(section).getByRole('link', { name: /Актуальная информация/ })).toHaveAttribute('href', '/meeting')
  })
  it('M06 shows full availability text', () => {
    const { section } = renderBlock('M06')
    expect(section).toHaveTextContent('индивидуальное психологическое консультирование взрослых женщин')
    expect(section).toHaveTextContent('Noble Fox не является службой экстренной помощи.')
  })
  it('C03 has text and no links', () => {
    const { section } = renderBlock('C03')
    expect(section).toHaveTextContent('Подтверждённые ссылки на авторские площадки будут добавлены после согласования.')
    expect(section.querySelectorAll('a')).toHaveLength(0)
  })
})

describe('CardCollection', () => {
  it('H05: 5 articles, 3 images, labels and statuses', () => {
    const { section } = renderBlock('H05')
    const articles = section.querySelectorAll('article')
    expect(articles).toHaveLength(5)
    expect(section.querySelectorAll('img')).toHaveLength(3)
    expect(within(articles[0] as HTMLElement).getByText('Журнал')).toBeInTheDocument()
    expect(within(articles[0] as HTMLElement).getByText('В подготовке')).toBeInTheDocument()
    articles.forEach((a) => expect(a.querySelectorAll('a')).toHaveLength(1))
    expect(within(articles[0] as HTMLElement).getByRole('link')).toHaveAttribute('href', '/library/autoportrait')
    expect(articles[0].querySelector('h3')).toHaveTextContent('Автопортрет')
    expect(within(section).getByRole('link', { name: /В библиотеку/ })).toHaveAttribute('href', '/library')
  })
  it('L03: 5 articles, no CTA', () => {
    const { section } = renderBlock('L03')
    expect(section.querySelectorAll('article')).toHaveLength(5)
    expect(section.querySelectorAll('a')).toHaveLength(5)
  })
})

describe('ArticleCards / Catalog', () => {
  it('L04: 2 CTAs and 2 article cards labelled «Статья»', () => {
    const { section } = renderBlock('L04')
    const articles = section.querySelectorAll('article')
    expect(articles).toHaveLength(2)
    expect(articles[0]).toHaveTextContent('Статья')
    expect(articles[0].querySelector('h3')).toHaveTextContent('Как ACT рассматривает критические мысли')
    expect(articles[1].querySelector('h3')).toHaveTextContent('Мандала. Искусство несовершенства')
    expect(section.querySelectorAll('a')).toHaveLength(4)
  })
  it('L05: placeholder grid of 11 visible works', () => {
    const { section } = renderBlock('L05')
    expect(section.querySelectorAll('article')).toHaveLength(11)
  })
})

describe('format blocks', () => {
  it.each(['T03', 'T04', 'T05', 'T06'])('%s shows «Форматы в разработке.» and has no links', (id) => {
    const { section } = renderBlock(id)
    expect(within(section).getByText('Форматы в разработке.')).toBeInTheDocument()
    expect(section.querySelectorAll('a')).toHaveLength(0)
    expect(section.querySelector('h3')).not.toBeNull()
  })
})

describe('Principles', () => {
  it('F03: ul with 8 items, bold lead', () => {
    const { section } = renderBlock('F03')
    const ul = section.querySelector('ul')!
    expect(ul).toHaveAttribute('role', 'list')
    expect(ul.querySelectorAll(':scope > li')).toHaveLength(8)
    expect(ul.querySelector('li strong')).toHaveTextContent('Свобода.')
  })
  it('M03: paragraphs become 4 list items', () => {
    const { section } = renderBlock('M03')
    expect(section.querySelectorAll('li')).toHaveLength(4)
  })
  it('P10: ol with 11 items and trailing note', () => {
    const { section } = renderBlock('P10')
    expect(section.querySelectorAll('ol > li')).toHaveLength(11)
    expect(section.querySelector('ol')).toHaveAttribute('role', 'list')
    expect(section).toHaveTextContent('Это темы моих профессиональных интересов, а не перечень доступных услуг.')
  })
})

describe('Essay & splits', () => {
  it('M08 renders emergency note', () => {
    const { section } = renderBlock('M08')
    expect(section).toHaveTextContent(site.microcopy.states.emergency)
  })
  it.each(['A02', 'P02'])('%s uses mobile short text with expand toggle, full text stays in DOM', (id) => {
    const b = byId(id)
    const { section } = renderBlock(id)
    const btn = within(section).getByRole('button', { name: b.expandLabel! })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(btn)
    expect(within(section).getByRole('button', { name: site.microcopy.actions.collapse })).toHaveAttribute('aria-expanded', 'true')
    const firstFullWords = b.body.split(/\s+/).slice(0, 3).join(' ')
    expect(section.textContent).toContain(firstFullWords)
  })
  it('M02 comparison: stacked paragraphs in the split (R6: preview wins)', () => {
    const { section } = renderBlock('M02')
    expect(section.querySelector('[data-compare]')).toBeNull()
    expect(section.querySelectorAll('p')).toHaveLength(4)
    expect(section.querySelector('p strong')).toHaveTextContent('Психолог')
  })
  it('photo split DOM order: heading → text → photo', () => {
    const { section } = renderBlock('H04')
    const h = section.querySelector('h2')!
    const p = section.querySelector('[data-body] p')!
    expect(p).toHaveTextContent('Сколько возможностей открывается человеку')
    const img = section.querySelector('img')!
    expect(h.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(p.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('P05 shows subtitle', () => {
    const { section } = renderBlock('P05')
    expect(section).toHaveTextContent('Авторская концепция Noble Fox')
  })
})

describe('WorkCard type label', () => {
  it('uses work.type verbatim', () => {
    const { section } = renderBlock('L05')
    const labels = [...section.querySelectorAll('article')].map((a) => a.querySelector('p')?.textContent)
    expect(labels).toEqual(site.works.map((w) => w.type))
  })
})

describe('Montage plate', () => {
  it('H06 heading sits on its own plate element, not on the photo', () => {
    const { section } = renderBlock('H06')
    const h2 = section.querySelector('h2')!
    expect(h2.closest('[data-plate]')).not.toBeNull()
    expect(h2.closest('[data-plate]')?.querySelector('img')).toBeNull()
  })
})

describe('BookHero / heroes', () => {
  it('L01: h1, shelf photo and three covers', () => {
    const { section } = renderBlock('L01')
    expect(section.querySelector('h1')).toHaveTextContent('Библиотека Благородной Лисы')
    expect(section.querySelectorAll('img')).toHaveLength(4)
  })
  it('A01 diptych: h1, subtitle, two photos', () => {
    const { section } = renderBlock('A01')
    expect(section.querySelector('h1')).toHaveTextContent('Об авторе')
    expect(section).toHaveTextContent('Ая Астея')
    expect(section.querySelectorAll('img')).toHaveLength(2)
  })
  it('H06 montage: four H3 subheadings from body', () => {
    const { section } = renderBlock('H06')
    expect(section.querySelectorAll('h3')).toHaveLength(4)
    expect(section.querySelectorAll('img')).toHaveLength(2)
  })
})
