import { describe, expect, it } from 'vitest'
import { visibleWorks } from '../../src/content'
import { availableTypes, filterWorks, normalize } from '../../src/lib/search'

const f = (text: string, type = 'all') => filterWorks(visibleWorks, { text, type })
describe('search', () => {
  it('filters by type', () => {
    expect(f('').length).toBe(11)
    expect(f('', 'Журналы').length).toBe(5)
    expect(f('', 'Статьи').length).toBe(6)
  })
  it('searches text, ё-insensitive, keeps collection order', () => {
    expect(f('МАНДАЛ').map((w) => w.id)).toEqual(['S01-P06', 'NF18-05'])
    expect(f('эмоциональное').map((w) => w.id)).toContain('NF18-08')
    expect(normalize('Ёлка')).toBe('елка')
    expect(normalize('  а   б ')).toBe('а б')
    expect(f('zzz')).toEqual([])
  })
  it('available types', () => {
    expect(availableTypes(visibleWorks)).toEqual(['Журналы', 'Статьи'])
  })
})
