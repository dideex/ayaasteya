/** Strip a trailing `/index.html` and trailing slashes so `/x/`, `/x/index.html` and `/x` hydrate the same route. */
export function normalizePath(pathname: string): string {
  const p = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '')
  return p === '' ? '/' : p
}
