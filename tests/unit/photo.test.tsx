import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Photo from '../../src/components/Photo'
import Cover from '../../src/components/Cover'
import { getWorks } from '../../src/content'
import images from '../../src/content/images.json'

const sizes = '(max-width:767px) 90vw, 675px'

describe('Photo', () => {
  it('priority: no lazy, fetchpriority high', () => {
    const { container } = render(<Photo slot="H01-P01" sizes={sizes} priority />)
    const img = container.querySelector('img')!
    expect(img).not.toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('fetchpriority', 'high')
  })

  it('non-priority: lazy and async', () => {
    const img = render(<Photo slot="H01-P01" sizes={sizes} />).container.querySelector('img')!
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
  })

  it('object-position from focal', () => {
    const img = render(<Photo slot="C01-P01" sizes={sizes} />).container.querySelector('img')!
    expect(img.style.objectPosition).toBe('50% 70%')
  })

  it('has avif/webp sources, dimensions and non-empty alt', () => {
    const { container } = render(<Photo slot="H01-P01" sizes={sizes} />)
    expect(container.querySelector('source[type="image/avif"]')).toBeInTheDocument()
    expect(container.querySelector('source[type="image/webp"]')).toBeInTheDocument()
    const img = container.querySelector('img')!
    expect(img.getAttribute('alt')).toBeTruthy()
    expect(img).toHaveAttribute('width')
    expect(img).toHaveAttribute('height')
    expect(img.getAttribute('src')).not.toMatch(/IMG_/)
  })
})

describe('Cover', () => {
  it('J04 placeholder: text, no img', () => {
    const [w] = getWorks(['J04'])
    const { container, getByText } = render(<Cover work={w} />)
    expect(getByText('Обложка в подготовке')).toBeInTheDocument()
    expect(getByText('NOBLE FOX')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()    // decorative: the adjacent title already names the work
    expect(container.querySelector('[data-plate]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('priority cover is eager with fetchpriority=high; default is lazy', () => {
    const [w] = getWorks(['J01'])
    const eager = render(<Cover work={w} priority />).container.querySelector('img')!
    expect(eager).not.toHaveAttribute('loading')
    expect(eager).toHaveAttribute('fetchpriority', 'high')
    const lazy = render(<Cover work={w} />).container.querySelector('img')!
    expect(lazy).toHaveAttribute('loading', 'lazy')
  })

  it('J01 renders real cover image', () => {
    const [w] = getWorks(['J01'])
    const img = render(<Cover work={w} />).container.querySelector('img')!
    expect(img.getAttribute('alt')).toContain('Автопортрет')
  })
})

describe('images.json variants', () => {
  const manifest = images as unknown as Record<string, { w: number; widths: number[] }>
  it('largest variant is the source width when the source is narrower than 1200', () => {
    for (const [slot, e] of Object.entries(manifest)) {
      expect(e.widths.at(-1), slot).toBe(Math.min(e.w, 1200))
      expect([...e.widths].sort((a, b) => a - b), slot).toEqual(e.widths)
    }
    expect(manifest.J01.widths).toEqual([400, 562])
  })
})
