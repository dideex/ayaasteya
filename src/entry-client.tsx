import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import { normalizePath } from './lib/normalizePath'
import { BASENAME } from './lib/base'

// Static hosts serve /x/index.html at /x/ (and at /x/index.html); prerender used /x, so normalise before hydrating.
const { pathname, search, hash } = window.location
const normalized = normalizePath(pathname)
if (normalized !== pathname) window.history.replaceState(null, '', normalized + search + hash)

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <BrowserRouter basename={BASENAME || undefined}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
