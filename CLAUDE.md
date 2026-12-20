# CLAUDE.md — AYA ASTEYA / NOBLE FOX · static site (R06)

## What this is
Static React frontend for the author site **«Ая Астея · Noble Fox»** (domain ayaasteya.com, Russian, `lang="ru"`).
**No backend, no auth, no admin, no CMS, no forms.** Pure static build (Vite → `dist/`).
Source of truth for design and copy: the closed handover package in [plan/](plan/) (R06, KP-10, 19.12.2026).

## Hard rules (from the handover, non-negotiable)
- **Confidential sources.** Never commit, push or upload `plan/` (raw JSON, originals, previews, svg, fonts). The repo stays private.
- **Deploy.** The owner allowed (20.12.2026) a public preview of the *build* on GitHub Pages (`dideex.github.io/ayaasteya/`, `npm run deploy:pages`). The handover's "no publication/indexing" applies to the domain ayaasteya.com: do not attach that domain or a CNAME, and keep noindex.
- `<meta name="robots" content="noindex,nofollow">` on every page; no canonical tag (`canonical_emit_enabled: false`); no sitemap; `robots.txt` → `Disallow: /`.
- **Disabled features stay disabled:** booking, payment, forms, data collection, registration, newsletter, email links, external/social links (`social_links` is empty), Privacy and NOBLE FOXX footer links (render as plain text / `aria-disabled`, no `href`).
- Never invent contacts, URLs, credentials, qualifications, diploma/practice claims, clients or results. Missing data → microcopy state (`microcopy.states.no_contact`, `closed_booking`, …).
- Library work read/download/listen actions only when `status=published && public_enabled && reading_enabled` + verified URL — in this release **none** qualify, so never render them.
- Do **not** ship `plan/WEBSITE_DEVELOPER_COPY_v0.4.json` raw. Build a filtered public payload (`src/content/`) without internal fields: `source_id`, `author_literary_source`, `*_internal`, `epigraph_provenance_internal`, `composition_note_internal`, chatgpt.com links, `legacy_id_map`, `author_review`, `release_policy`, `photo_register` originals.
- Do not change texts, route names, block IDs or CTA labels from v0.4. Don't shorten copy (mobile short variants allowed only with an expand control that keeps the full text).
- No stock/generated portraits; images only from `plan/assets/` by slot ID.
- Fonts: only Cormorant Garamond + Manrope (OFL, from `plan/fonts/`, convert to WOFF2). Prata is **not** used.

## Sources in plan/
| File | Use |
|---|---|
| `WEBSITE_DEVELOPER_COPY_v0.4.json` | All copy: `navigation` (8), `pages[].blocks[]` (61 blocks, `kind`, `heading`, `body_markdown`, `mobile_body_markdown`, `actions`), `works` (15), `work_template`, `availability` (module A), `microcopy` (nav/actions/filters/states/footer/error404) |
| `R06_ART_DIRECTION_CHAPTER.md` | Art direction: per-page composition, colors, typography, responsive rules, UI states, acceptance criteria — read before any layout work |
| `block_layout.json` | Per page/device: block ID → [y-start, y-end, background, composition]. Use bg + composition; **never** hard-code heights |
| `design_tokens.css/.json` | Colors, fonts, breakpoints, margins |
| `photo_register.json`, `R06_PHOTO_REGISTER_AND_PRODUCTION_SCORE.md`, `R06_PHOTOGRAPHIC_MATRIX.csv` | Photo slots (`H01-P01` …): asset file, size/position per device, `focal` → `object-position` |
| `previews/*.jpg` | Visual reference (desktop 1440, mobile 390) — the visual target |
| `svg/*.svg` | Editable spec (not production HTML) |
| `assets/` | Web copies of photos + covers `J01–J03.webp` |

## Site map (8 routes + work template + 404)
`/` home (H01–H08 + H04S) · `/about` (A01–A06) · `/philosophy` (F01–F06) · `/psychology` (P01–P12) · `/library` (L01–L06) · `/meeting` (M01–M08) · `/studio` (T01–T10) · `/contacts` (C01–C04) · `/library/:slug` (works with `card_visible_in_preview && locale==='ru'`: J01–J05 + 6 articles = 11) · `*` 404.

Composition kinds (from `block_layout.json`): `hero`, `portrait`, `essay`, `photo-left`, `photo-right`, `quote`, `principles`, `status`, `facts`, `collection`, `articlecards`, `catalog`, `bookhero`, `contacthero`, `art`, plus home-specific R05 variants (wall/C, typographic pause, montage, meeting montage, horizon).

## Stack & conventions
- Vite + React + TypeScript, React Router (`BrowserRouter`), prerender every route to static HTML at build (see docs/PLAN.md).
- Styling: plain CSS + CSS Modules, design tokens as CSS custom properties (`src/styles/tokens.css`). No UI kit.
- Content rendering: small markdown → React (paragraphs, emphasis, lists); `«ёлочки»`, `—`, NBSP after short prepositions.
- Pages are data-driven: `PageRenderer` maps `block.id` → a composition component; block ID is the DOM `id` (anchor) for QA.
- Layout: 1440 (margin 80, 12 col / 24 gutter, content 1280), 768 (margin 32, 8 col), 390 (margin 23), 320 (margin 16). Body text ≥16px, reading width ≤735px / ~70ch.
- A11y: semantic h1/h2/h3, skip link, mobile menu (`aria-expanded`, Escape, focus return), `:focus-visible` 2px outline offset 3px, ≥44px touch targets, WCAG 2.2 AA contrast, `alt` from actual image.
- Images: `<picture>` AVIF/WebP/JPEG, `width/height` set, `object-position` from focal, lazy except LCP.
- Targets: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1.

## Commands
- `npm run deploy:pages` — build with `BASE_PATH=/ayaasteya/` and force-push `dist/` to the `gh-pages` branch (needs `plan/` locally)
- `npm run dev` — Vite dev server · `npm run preview` — vite preview · `npm run serve:dist` — static server for `dist/` on 127.0.0.1:4173 (correct deep links + 404)
- `npm run build` — `tsc --noEmit` → `content` → `images` → client + SSR build → `scripts/prerender.mjs`; then `postbuild` runs the leak guard `scripts/check-dist.mjs`
- `npm test` — vitest unit · `npm run test:e2e` — Playwright (builds, serves `dist/`; `E2E_SKIP_BUILD=1`, `E2E_WEBKIT=1`) · `npm run lint`
- `npm run content` — regenerate filtered public content (`src/content/`) from `plan/` JSON
- `npm run images` — AVIF/WebP/JPEG variants from `plan/assets/` into `public/img/` (alt texts: `scripts/alt.ru.json`)
- `npm run fonts` — WOFF2 from `plan/fonts/` into `public/fonts/`
- Handover docs: [README.md](README.md), [docs/QA.md](docs/QA.md) (coverage table, open questions)

## Plan
Implementation plan: [docs/PLAN.md](docs/PLAN.md).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
