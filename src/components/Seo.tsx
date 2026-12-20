import { createContext, useContext, useEffect, type ReactNode } from 'react'

export interface SeoCollector { title?: string; description?: string; notFound?: boolean }

export const SeoContext = createContext<SeoCollector | null>(null)

export function SeoProvider({ collector, children }: { collector: SeoCollector; children: ReactNode }) {
  return <SeoContext.Provider value={collector}>{children}</SeoContext.Provider>
}

export default function Seo({ title, description }: { title: string; description: string }) {
  const collector = useContext(SeoContext)
  if (collector) {
    Object.assign(collector, { title, description })
  }
  useEffect(() => {
    document.title = title
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = description
  }, [title, description])
  return null
}
