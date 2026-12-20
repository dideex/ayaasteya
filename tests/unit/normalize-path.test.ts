import { describe, expect, it } from 'vitest'
import { normalizePath } from '../../src/lib/normalizePath'

describe('normalizePath', () => {
  it.each([
    ['/', '/'],
    ['/index.html', '/'],
    ['/about', '/about'],
    ['/about/', '/about'],
    ['/about/index.html', '/about'],
    ['/library/autoportrait/index.html', '/library/autoportrait'],
    ['/library//', '/library'],
  ])('%s → %s', (input, out) => expect(normalizePath(input)).toBe(out))
})
