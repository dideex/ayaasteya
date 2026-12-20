import images from '../content/images.json'
import { asset } from '../lib/base'

type Entry = { w: number; h: number; focal: [number, number]; widths: number[]; alt: string }
const manifest = images as unknown as Record<string, Entry>

interface PhotoProps {
  slot: string
  sizes: string
  priority?: boolean
  className?: string
  alt?: string
}

const srcSet = (slot: string, widths: number[], ext: string) =>
  widths.map((w) => `${asset(`img/${slot}-${w}.${ext}`)} ${w}w`).join(', ')

export default function Photo({ slot, sizes, priority = false, className, alt }: PhotoProps) {
  const e = manifest[slot]
  if (!e) throw new Error(`Unknown photo slot: ${slot}`)
  const largest = e.widths[e.widths.length - 1]
  const [fx, fy] = e.focal
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(slot, e.widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(slot, e.widths, 'webp')} sizes={sizes} />
      <img
        className={className}
        src={asset(`img/${slot}-${largest}.jpg`)}
        srcSet={srcSet(slot, e.widths, 'jpg')}
        sizes={sizes}
        width={e.w}
        height={e.h}
        alt={alt ?? e.alt}
        style={{ objectPosition: `${fx * 100}% ${fy * 100}%` }}
        loading={priority ? undefined : 'lazy'}
        decoding={priority ? undefined : 'async'}
        fetchPriority={priority ? 'high' : undefined}
      />
    </picture>
  )
}
