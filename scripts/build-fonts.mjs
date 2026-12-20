// Converts plan/fonts/*.ttf → subset public/fonts/*.woff2 and copies OFL licenses.
// Subset: Basic Latin, Latin-1 Supplement, General Punctuation, Cyrillic, plus every character used in
// src/content/site.json and in src/** (UI strings, CSS `content`). Fails if a used character exists in the
// original font but is missing from the subset; characters the original font lacks are reported only.
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import subsetFont from 'subset-font'
import wawoff2 from 'wawoff2'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'plan/fonts')
const out = path.join(root, 'public/fonts')

const fonts = [
  ['cormorant-garamond/CormorantGaramond_400Regular.ttf', 'CormorantGaramond-400.woff2'],
  ['cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf', 'CormorantGaramond-400-italic.woff2'],
  ['cormorant-garamond/CormorantGaramond_700Bold.ttf', 'CormorantGaramond-700.woff2'],
  ['cormorant-garamond/CormorantGaramond_700Bold_Italic.ttf', 'CormorantGaramond-700-italic.woff2'],
  ['manrope/Manrope_400Regular.ttf', 'Manrope-400.woff2'],
  ['manrope/Manrope_700Bold.ttf', 'Manrope-700.woff2'],
]
const licenses = [
  ['cormorant-garamond/OFL.txt', 'CormorantGaramond-OFL.txt'],
  ['manrope/OFL.txt', 'Manrope-OFL.txt'],
]

const RANGES = [
  [0x0020, 0x007e], // Basic Latin
  [0x00a0, 0x00ff], // Latin-1 Supplement (NBSP, « », …)
  [0x2000, 0x206f], // General Punctuation (— – … ‘ ’ “ ” narrow NBSP U+202F, …)
  [0x0400, 0x04ff], // Cyrillic
]
// UI glyphs used outside site.json text (arrows on action links etc.)
const EXTRA = '↗→←↑↓№×'

const isControlOrSpace = (cp) => cp < 0x20 || (cp >= 0x7f && cp < 0xa0) || /\s/u.test(String.fromCodePoint(cp))

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
}

/** Code points that must render in the site fonts: content + source strings. */
export function usedCodePoints() {
  const site = readFileSync(path.join(root, 'src/content/site.json'), 'utf8')
  let text = JSON.stringify(JSON.parse(site)) // decoded \u escapes
  for (const f of walk(path.join(root, 'src'))) {
    if (/\.(tsx?|css)$/.test(f)) text += readFileSync(f, 'utf8')
  }
  return { site: codePoints(JSON.parse(site)), all: new Set([...text].map((c) => c.codePointAt(0))) }
}

function codePoints(value, acc = new Set()) {
  if (typeof value === 'string') for (const c of value) acc.add(c.codePointAt(0))
  else if (Array.isArray(value)) for (const v of value) codePoints(v, acc)
  else if (value && typeof value === 'object') for (const v of Object.values(value)) codePoints(v, acc)
  return acc
}

/** Unicode code points mapped by the font's cmap (formats 4 and 12). */
export function cmapCodePoints(buf) {
  const numTables = buf.readUInt16BE(4)
  let cmap = -1
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') cmap = buf.readUInt32BE(rec + 8)
  }
  if (cmap < 0) throw new Error('no cmap table')
  const set = new Set()
  const n = buf.readUInt16BE(cmap + 2)
  for (let i = 0; i < n; i++) {
    const platform = buf.readUInt16BE(cmap + 4 + i * 8)
    const off = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4)
    if (platform !== 0 && platform !== 3) continue
    const format = buf.readUInt16BE(off)
    if (format === 4) {
      const segX2 = buf.readUInt16BE(off + 6)
      const ends = off + 14, starts = ends + segX2 + 2, deltas = starts + segX2, rangeOffs = deltas + segX2
      for (let s = 0; s < segX2 / 2; s++) {
        const end = buf.readUInt16BE(ends + s * 2), start = buf.readUInt16BE(starts + s * 2)
        const delta = buf.readInt16BE(deltas + s * 2), ro = buf.readUInt16BE(rangeOffs + s * 2)
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let gid
          if (ro === 0) gid = (c + delta) & 0xffff
          else {
            const g = buf.readUInt16BE(rangeOffs + s * 2 + ro + (c - start) * 2)
            gid = g === 0 ? 0 : (g + delta) & 0xffff
          }
          if (gid !== 0) set.add(c)
        }
      }
    } else if (format === 12) {
      const groups = buf.readUInt32BE(off + 12)
      for (let g = 0; g < groups; g++) {
        const p = off + 16 + g * 12
        const start = buf.readUInt32BE(p), end = buf.readUInt32BE(p + 4), gid = buf.readUInt32BE(p + 8)
        for (let c = start; c <= end; c++) if (gid + (c - start) !== 0) set.add(c)
      }
    }
  }
  return set
}

async function main() {
  const used = usedCodePoints()
  const wanted = new Set()
  for (const [a, b] of RANGES) for (let c = a; c <= b; c++) wanted.add(c)
  for (const c of used.all) if (c >= 0x20 && !isControlOrSpace(c)) wanted.add(c)
  for (const c of EXTRA) wanted.add(c.codePointAt(0))
  wanted.add(0x00a0); wanted.add(0x202f); wanted.add(0x0020)

  await mkdir(path.join(out, 'licenses'), { recursive: true })
  const errors = []
  for (const [from, to] of fonts) {
    const ttf = await readFile(path.join(src, from))
    const original = cmapCodePoints(ttf)
    const text = [...wanted].filter((c) => original.has(c)).map((c) => String.fromCodePoint(c)).join('')
    const sfnt = await subsetFont(ttf, text, { targetFormat: 'sfnt' })
    const subset = cmapCodePoints(sfnt)
    const absent = []
    for (const c of used.site) {
      if (isControlOrSpace(c) && c !== 0x00a0 && c !== 0x202f) continue
      if (subset.has(c)) continue
      if (original.has(c)) errors.push(`${to}: U+${c.toString(16).toUpperCase().padStart(4, '0')} «${String.fromCodePoint(c)}» dropped by subsetting`)
      else absent.push(String.fromCodePoint(c))
    }
    const woff2 = await wawoff2.compress(sfnt)
    await writeFile(path.join(out, to), woff2)
    console.log(`font ${to} ${woff2.length} B, ${subset.size} code points` +
      (absent.length ? ` (not in original font, falls back: ${absent.map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ')})` : ''))
  }
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  for (const [from, to] of licenses) {
    await copyFile(path.join(src, from), path.join(out, 'licenses', to))
  }
}

await main()
