const NBSP = '\u00A0'
const SHORT = 'в|к|с|о|у|и|а|на|по|за|из|от|до|не|ни|же'
// \b does not work with Cyrillic: use explicit boundaries.
const PREP = new RegExp(`(?<=^|[\\s(«„"—])(${SHORT})[ \\u00A0]+(?=\\S)`, 'giu')
const DASH = /[ \u00A0]+—/g

export function typograph(text: string): string {
  return text.replace(PREP, `$1${NBSP}`).replace(DASH, `${NBSP}—`)
}
