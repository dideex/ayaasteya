import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { SeoProvider, type SeoCollector } from './components/Seo'
import { routes } from './routes'
import { BASENAME } from './lib/base'

/** Concrete paths to prerender; '/__404' hits the '*' route. */
export const prerenderPaths: string[] = [
  ...routes.filter((r) => r.path !== '*').map((r) => r.path),
  '/__404',
]

export interface RenderResult {
  html: string
  title: string
  description: string
  status: 200 | 404
}

export function render(url: string): RenderResult {
  const collector: SeoCollector = {}
  const html = renderToString(
    <SeoProvider collector={collector}>
      <StaticRouter basename={BASENAME || undefined} location={BASENAME + url}>
        <App />
      </StaticRouter>
    </SeoProvider>,
  )
  return {
    html,
    title: collector.title ?? '',
    description: collector.description ?? '',
    status: collector.notFound ? 404 : 200,
  }
}
