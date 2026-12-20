import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { site, getPage, getWorkBySlug, getWorks, visibleWorks } from '../../src/content'

const src = JSON.parse(readFileSync('plan/WEBSITE_DEVELOPER_COPY_v0.4.json', 'utf8'))

describe('content payload', () => {
  it('has 8 pages and 61 blocks in source order', () => {
    expect(site.pages).toHaveLength(8)
    expect(site.pages.flatMap((p) => p.blocks)).toHaveLength(61)
    for (const sp of src.pages) {
      expect(getPage(sp.id).blocks.map((b) => b.id)).toEqual(sp.block_ids)
    }
  })

  it('exposes the visible works in order', () => {
    expect(visibleWorks.map((w) => w.id)).toEqual([
      'J01', 'J02', 'J03', 'J04', 'J05', 'NF18-02', 'NF18-03', 'NF18-08', 'S01-P12', 'S01-P06', 'NF18-05',
    ])
    expect(getWorkBySlug('autoportrait')?.id).toBe('J01')
    expect(getWorkBySlug('nope')).toBeUndefined()
    expect(getWorks(['J02', 'J01']).map((w) => w.id)).toEqual(['J02', 'J01'])
    expect(getWorks(['J01', 'J06']).map((w) => w.id)).toEqual(['J01'])
  })

  it('does not leak confidential data', () => {
    const json = JSON.stringify(site)
    for (const bad of ['chatgpt.com', 'libfile_', 'source_id', '_internal', 'IMG_', 'canonical']) {
      expect(json).not.toContain(bad)
    }
    for (const w of site.works) {
      expect(w).not.toHaveProperty('body')
      expect(w).not.toHaveProperty('bodyMarkdown')
      expect(w).not.toHaveProperty('body_markdown')
    }
  })

  it('binds availability text', () => {
    const home = getPage('home')
    expect(home.blocks.find((b) => b.id === 'H04S')!.body).toBe(
      'Запись на индивидуальные консультации пока не открыта.',
    )
    const m06 = getPage('meeting').blocks.find((b) => b.id === 'M06')!
    expect(m06.body).toBe(src.availability.modules[0].body_markdown)
    expect(m06.note).toBeNull()
    expect(getPage('meeting').blocks.find((b) => b.id === 'M08')!.note).toBe(src.microcopy.states.emergency)
    for (const id of ['T03', 'T04', 'T05', 'T06']) {
      expect(getPage('studio').blocks.find((b) => b.id === id)!.note).toBe(src.microcopy.states.formats_in_development)
    }
  })

  it('maps tone, composition and photos', () => {
    const b = (id: string) => getPage('home').blocks.find((x) => x.id === id)!
    expect(b('H01').tone).toBe('ivory')
    expect(b('H02').tone).toBe('burgundy')
    expect(b('H01').composition).toBe('wall')
    expect(b('H06').composition).toBe('montage')
    expect(b('H01').photos).toEqual(['H01-P01', 'H01-P02'])
    expect(getPage('library').blocks.find((x) => x.id === 'L01')!.photos).toEqual(['L01-P01'])
  })

  it('keeps only internal, known action routes', () => {
    const routes = new Set([...site.pages.map((p) => p.route), ...visibleWorks.map((w) => w.route)])
    for (const blk of site.pages.flatMap((p) => p.blocks)) {
      for (const a of blk.actions) {
        expect(a.route).toMatch(/^\/[a-z\-/]*$/)
        expect(routes.has(a.route)).toBe(true)
        expect(Object.keys(a).sort()).toEqual(['label', 'route'])
      }
    }
  })

  it('footer links are disabled text', () => {
    expect(site.footer.privacy).toEqual({ label: 'Конфиденциальность', enabled: false })
    expect(site.footer.edition).toEqual({ label: 'NOBLE FOXX', enabled: false })
  })

  it('assigns covers only to J01–J03', () => {
    expect(site.works.filter((w) => w.cover).map((w) => w.cover)).toEqual(['J01', 'J02', 'J03'])
  })
})
