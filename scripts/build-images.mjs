// Generates public/img/<id>-<w>.{avif,webp,jpg} and src/content/images.json
// from plan/photo_register.json + plan/assets. Never emits original filenames or source ids.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const assets = join(root, 'plan/assets')
const out = join(root, 'public/img')
// 600w: mobile LCP photos (~330 CSS px at DPR 1.75) otherwise pull the 800w file
const WIDTHS = [400, 600, 800, 1200]

/** Standard widths up to the source width, plus the source width itself when it is below the largest standard one
 *  (a 562px cover gets 400w + 562w, not just 400w; a 1152px photo gets …800w + 1152w). */
export function variantWidths(w) {
  const widths = WIDTHS.filter((x) => x <= w)
  if (w < WIDTHS[WIDTHS.length - 1] && !widths.includes(w)) widths.push(w)
  return widths
}

const register = JSON.parse(readFileSync(join(root, 'plan/photo_register.json'), 'utf8'))
const alt = JSON.parse(readFileSync(join(root, 'scripts/alt.ru.json'), 'utf8'))
const site = JSON.parse(readFileSync(join(root, 'src/content/site.json'), 'utf8'))

const items = register.map((r) => {
  const desktop = r.placements.find((p) => p.device === 'DESKTOP') ?? r.placements[0]
  if (!alt[r.slot]) throw new Error(`Missing alt for ${r.slot}`)
  return { id: r.slot, file: r.asset, focal: desktop.focal, alt: alt[r.slot] }
})
for (const id of ['J01', 'J02', 'J03']) {
  const work = site.works.find((w) => w.cover === id)
  if (!work) throw new Error(`No work with cover ${id}`)
  items.push({ id, file: `${id}.webp`, focal: [0.5, 0.5], alt: `Обложка журнала «${work.title}»` })
}

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const manifest = {}
for (const it of items) {
  const src = join(assets, it.file)
  const { width: w, height: h } = await sharp(src).metadata()
  const widths = variantWidths(w)
  for (const width of widths) {
    const base = () => sharp(src).rotate().resize({ width, withoutEnlargement: true })
    await base().avif({ quality: 55 }).toFile(join(out, `${it.id}-${width}.avif`))
    await base().webp({ quality: 78 }).toFile(join(out, `${it.id}-${width}.webp`))
    await base().jpeg({ quality: 80, mozjpeg: true }).toFile(join(out, `${it.id}-${width}.jpg`))
  }
  manifest[it.id] = { w, h, focal: it.focal, widths, alt: it.alt }
}

writeFileSync(join(root, 'src/content/images.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(`images: ${items.length} sources processed`)
