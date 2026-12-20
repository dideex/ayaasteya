// Deploy prefix from Vite `base` (BASE_PATH env at build time). '/' locally, '/ayaasteya/' on GitHub Pages.
export const BASE_URL: string = import.meta.env.BASE_URL

/** Router basename: '' for root, '/ayaasteya' for a sub-path deploy. */
export const BASENAME = BASE_URL.replace(/\/+$/, '')

/** Public-dir asset URL, e.g. asset('img/x.jpg') → '/ayaasteya/img/x.jpg'. */
export const asset = (path: string): string => BASE_URL + path.replace(/^\/+/, '')
