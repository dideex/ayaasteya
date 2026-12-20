// Converts plan/fonts/*.ttf → public/fonts/*.woff2 and copies OFL licenses.
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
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

await mkdir(path.join(out, 'licenses'), { recursive: true })
for (const [from, to] of fonts) {
  const woff2 = await wawoff2.compress(await readFile(path.join(src, from)))
  await writeFile(path.join(out, to), woff2)
  console.log('font', to, woff2.length)
}
for (const [from, to] of licenses) {
  await copyFile(path.join(src, from), path.join(out, 'licenses', to))
}
