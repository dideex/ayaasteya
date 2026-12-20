# Noble Fox R06 — Static React Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать закрытый статический сайт «Ая Астея · Noble Fox» на React: 8 маршрутов, 61 блок, шаблон произведения библиотеки и 404. Всё строго по пакету R06 из `plan/`.

**Architecture:** Контент один раз проходит через build-скрипт. Он берёт `plan/*.json`, оставляет только разрешённые поля и пишет типизированный `src/content/site.json`. Страницы рендерятся из данных. `PageRenderer` выбирает компонент композиции по `composition` из `block_layout.json` и `kind` из v0.4. Vite собирает SPA. Затем каждый маршрут пре-рендерится в отдельный `index.html` (`renderToString` + `StaticRouter`), поэтому `dist/` — чистая статика без сервера.

**Tech Stack:** Node 24, Vite, React 19, TypeScript (strict), React Router, CSS Modules + CSS custom properties, Vitest + Testing Library (jsdom), Playwright + @axe-core/playwright, sharp (изображения), fonttools/`wawoff2` (WOFF2). Перед кодом, который использует новую библиотеку, свериться с актуальной документацией через Context7 (Vite SSR/prerender, React Router `StaticRouter`, sharp).

**Spec:** [plan/R06_ART_DIRECTION_CHAPTER.md](../plan/R06_ART_DIRECTION_CHAPTER.md), [plan/WEBSITE_DEVELOPER_COPY_v0.4.json](../plan/WEBSITE_DEVELOPER_COPY_v0.4.json), [plan/block_layout.json](../plan/block_layout.json), [plan/photo_register.json](../plan/photo_register.json), [plan/design_tokens.css](../plan/design_tokens.css), визуальный эталон — [plan/previews/](../plan/previews/). Правила проекта — [CLAUDE.md](../CLAUDE.md).

## Global Constraints

- Закрытая передача: не публиковать, не делать `git push` в публичный remote и не деплоить публично. Без бекенда, авторизации, админки и CMS.
- Каждая страница: `<html lang="ru">` и `<meta name="robots" content="noindex,nofollow">`. Без `<link rel=canonical>` (`canonical_emit_enabled: false`). Без sitemap. `public/robots.txt` = `User-agent: *\nDisallow: /`.
- Запрещено в `dist/`: строки `chatgpt.com`, `libfile_`, `source_id`, `_internal`, `IMG_`, `legacy_id_map`, `release_policy`, `author_review`, `body_markdown` произведений. Сам `WEBSITE_DEVELOPER_COPY_v0.4.json` в бандл не попадает.
- Отключено и не рендерится как активное: запись, оплата, формы, email, регистрация, рассылка, внешние/соцссылки (`social_links: []`), Privacy и NOBLE FOXX в футере (`privacy_enabled: false`, `edition_link_enabled: false`). Это текст без `href`.
- Действия «Читать / Скачать / Слушать» у произведений не рендерятся: в R06 ни одно произведение не проходит guard `status=published && public_enabled && reading_enabled && published_url`.
- Тексты, ID блоков, маршруты и подписи CTA — дословно из v0.4. Текст не урезать.
- Шрифты: только Cormorant Garamond (400, 400 italic, 700, 700 italic) и Manrope (400, 700) из `plan/fonts/`, формат WOFF2, `font-display: swap`. Prata не использовать.
- Цвета — только 11 токенов `design_tokens.css`. Текст на тёмных фонах (INK `#263843`, BURGUNDY `#642C37`, DEEP GREEN `#283634`) — PAPER `#FAF6EE`. На светлых (IVORY, PAPER, SAGE, MIST) — GRAPHITE `#292B2D`. TOBACCO `#765744` — только вторичный текст на светлом. Контраст WCAG 2.2 AA (≥4.5:1 для текста).
- Сетка: 1440 → поля 80, 12 колонок, gutter 24, контент 1280. 768 → поля 32, 8 колонок. 390 → поля 23. 320 → поля 16. Основной текст ≥16px. Ширина чтения ≤735px (~70ch).
- Высоту блоков из `block_layout.json` не задавать: её определяет текст.
- Фото только из `plan/assets/`, по слотам. На фото нет текста. `object-position` берётся из `focal`. Обложки — `object-fit: contain`.
- Зоны касания ≥44px. `:focus-visible` — outline 2px, offset 3px. Мобильное меню: `aria-expanded`, Escape, возврат фокуса.
- Целевые метрики: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1.

## Review Focus

1. **Утечка закрытых данных в сборку.** Внутренние поля или исходный JSON попадают в `dist/`. Ожидается: нулевые вхождения запрещённых строк. Пиннинг: Task 2 (тест payload) и Task 10 (сканирование `dist/`).
2. **Ширина 320px и длинные русские заголовки** («Философия Благородной Лисы», «Профессиональная практика — актуальная информация») дают горизонтальный скролл. Ожидается: `scrollWidth <= innerWidth` на каждом маршруте. Пиннинг: Task 11 (Playwright на 320/390/768/1440).
3. **Прямой заход по глубокой ссылке** `/library/first-meeting` или на несуществующий `/library/xyz` на статическом хостинге. Ожидается: пре-рендеренная страница произведения; для неизвестного slug — страница 404 «Страница не найдена». Пиннинг: Task 9 и Task 10.
4. **Поиск в библиотеке с регистром, «ё/е» и пустым результатом.** «ЁЛОЧКА» против «ёлочка», «эмоциональное» — должно находиться; пустой запрос — все 11. Ожидается: регистронезависимый поиск с нормализацией «ё→е»; пустое состояние `empty_search` и кнопка «Сбросить фильтры». Пиннинг: Task 8.
5. **Клавиатура без мыши:** skip link, меню на мобильном, раскрытие A02/P02, фильтры. Ожидается: всё достижимо Tab, видимый фокус, Escape закрывает меню и возвращает фокус на кнопку. Пиннинг: Task 5, Task 7, Task 11 (axe).

---

## Анализ страниц (из plan/)

Общий каркас всех страниц: Header (подпись «NOBLE FOX / Ая Астея» в две строки, 8 пунктов навигации, текущий маршрут подчёркнут) → `<main id="content">` → блоки → Footer (подпись «Ая Астея · Noble Fox», строка «Психология, философия, литература и искусство.», навигация, права). Цвет фона каждого блока берётся из `block_layout.json`, композиция — из `block_layout.json` + `kind`.

Компоненты композиций (`src/blocks/`):

| Компонент | composition / kind | Блоки |
|---|---|---|
| `HeroWall` | `R05 wall / C` | H01 |
| `PortraitBand` | `R05 portrait` | H02 |
| `TypographicPause` | `R05 typographic pause` | H03 |
| `PortraitDiptych` (H1 + большое фото + малое фото) | `portrait` + kind `hero`/`text` | A01, F01, T01, M01 |
| `Gallery` | `portrait` + kind `gallery` | T08 |
| `PhotoSplit side="right"\|"left"` | `photo-right` / `photo-left` | H04, A02, A05, F05, P05, P09, M04, T05, T06 |
| `StatusBand` | `status` (+ essay с availability, C04) | H04S, P03, M06, C03, C04 |
| `CardCollection` | `collection` | H05, L03 |
| `Montage` | `R05 montage` | H06 |
| `MeetingMontage` | `R05 meeting montage` | H07 |
| `Horizon` | `R05 horizon` | H08 |
| `Essay` (варианты `split` — H2 слева / текст справа для коротких; `long` — колонка ≤735px) | `essay` | A03, F02, F04, P02, P04, P06, P07, P08, P11, L02, L06, M02, M05, M07, M08, T03, T04, T10, C02 |
| `Facts` | `facts` | A04 |
| `Quote` | `quote` | A06, F06, P12, T02, T09 |
| `Principles` (markdown-список → 2 колонки / 1 на мобильном) | `principles` | F03, P10, M03 |
| `HeroPhoto` | `hero` | P01 |
| `BookHero` | `bookhero` | L01 |
| `ArticleCards` | `articlecards` | L04 |
| `Catalog` (поиск + фильтр) | `catalog` | L05 |
| `ArtBlock` | `art` | T07 |
| `ContactHero` | `contacthero` | C01 |

### `/` Главная — «Искусство жить» (9 блоков; литература принята 18.12.2026)
- **H01** `HeroWall`, IVORY + полоса SAGE справа. H1 «Искусство / *жить*»: вторая строка курсивом BURGUNDY, 149/208px на desktop, 65/92px на mobile. Фото H01-P01 675×900 и H01-P02 294×404 (накладка), это LCP-изображение (`fetchpriority="high"`, без lazy). CTA: «Познакомиться с автором» → /about, «Исследовать библиотеку» → /library.
- **H02** `PortraitBand`, BURGUNDY. H2 «Ая Астея», текст, фото H02-P01 436×586 справа. CTA «Об авторе».
- **H03** `TypographicPause`, IVORY. H2 + горизонтальная линия, крупная курсивная цитата BURGUNDY. CTA «Философия Благородной Лисы».
- **H04** `PhotoSplit right`, INK, фото H04-P01. **H04S** `StatusBand`, SAGE: текст из `availability.A.short`, CTA «Актуальная информация» → /meeting.
- **H05** `CardCollection`, PAPER: 5 карточек J01–J05. J01–J03 — реальные обложки `.webp`. J04/J05 — типографическая обложка «NOBLE FOX / название / Обложка в подготовке» на INK и SAGE. Подпись «Журнал», название, статус «В подготовке». CTA «В библиотеку».
- **H06** `Montage`, DEEP GREEN: большое фото H06-P01 слева, квадрат H06-P02 (мандала) поверх, плашка с H2, справа 4 подзаголовка H3 THE ART OF … CTA «Творчество и образование».
- **H07** `MeetingMontage`, SAGE: H2, курсивная врезка, фото H07-P01 (малое) и H07-P02 (большое). CTA «О культуре психологической помощи».
- **H08** `Horizon`, IVORY + фото H08-P01 справа в полную высоту. H2 «Искусство жить» и курсивная цитата.

### `/about` Об авторе (6 блоков)
A01 `PortraitDiptych` BURGUNDY (H1 «Об авторе», subtitle «Ая Астея», A01-P01 + A01-P02) · A02 `PhotoSplit right` PAPER, длинный текст. **На mobile — `mobile_body_markdown` и кнопка «Показать полностью» / «Свернуть»; полный текст остаётся в DOM** · A03 `Essay` INK, CTA → /library/art-of-knowing · A04 `Facts` IVORY · A05 `PhotoSplit left` DEEP GREEN, 2 CTA · A06 `Quote` SAGE, CTA → /philosophy.

### `/philosophy` Философия Благородной Лисы (6)
F01 `PortraitDiptych` DEEP GREEN (F01-P01 + F01-P02, море) · F02 `Essay split` IVORY (kind quote — первый абзац курсивом) · F03 `Principles` PAPER: 8 пунктов `- **Название.** текст`, 2 колонки, жирный лид — Cormorant · F04 `Essay` INK, CTA /psychology · F05 `PhotoSplit left` SAGE, 2 CTA · F06 `Quote` BURGUNDY, CTA /library/art-of-living.

### `/psychology` Психология (12)
P01 `HeroPhoto` INK (H1, subtitle, фото P01-P01, CTA → /library/what-interests-me-in-psychology) · P02 `Essay long` PAPER, mobile-сокращение с раскрытием, как A02 · P03 `StatusBand` SAGE (availability short) · P04 `Essay` IVORY · P05 `PhotoSplit right` DEEP GREEN, subtitle «Авторская концепция Noble Fox» · P06 `Essay` PAPER, CTA · P07 `Essay` SAGE · P08 `Essay` IVORY · P09 `PhotoSplit left` INK, CTA · P10 `Principles` PAPER (kind list) · P11 `Essay` MIST · P12 `Quote` BURGUNDY, 2 CTA. Регистр A: строгий, текст важнее декора.

### `/library` Библиотека Благородной Лисы (6)
L01 `BookHero` INK: H1 и текст слева, фото полки L01-P01 и три обложки J01–J03 веером справа · L02 `Essay split` IVORY · L03 `CardCollection` PAPER, J01–J05, сетка 5 → 2 → 1 · L04 `ArticleCards` SAGE: 2 CTA и 2 карточки S01-P12 и S01-P06, сетка 2 → 1 · L05 `Catalog` PAPER: поиск «Поиск по библиотеке», фильтр по типу «Все произведения · Журналы · Статьи» (только типы, где есть произведения), сетка карточек 3 → 1, счётчик результатов `aria-live`, пустое состояние, сброс. 11 карточек: `card_visible_in_preview && locale==='ru'`. WHO, POETRY, BOOKS и J06 скрыты · L06 `Essay split` INK.
Отдельный маршрут **`/library/:slug`** (11 страниц), порядок по `work_template.block_order`: breadcrumb «Библиотека / {title}» → обложка (если есть) + H1 + автор + тип/коллекция → annotation (или excerpt) → статус `availability_label` + `unavailable_invite` → author_intro (если есть) → contents (если есть) → *тело не выводится* → «Другие произведения» (`related_ids`, только видимые) → rights → «К библиотеке».

### `/meeting` Пространство встречи (8)
M01 `PortraitDiptych` SAGE (H1 + длинный текст, M01-P01 + M01-P02) · M02 `Essay` PAPER, kind comparison: три абзаца «**Психолог** / **Клиент** / **Вместе**» как 3 колонки на desktop · M03 `Principles` INK · M04 `PhotoSplit right` IVORY, CTA /library/first-meeting · M05 `Essay` PAPER, kind format · M06 `StatusBand` DEEP GREEN, **полный** `availability.A.body_markdown` · M07 `Essay` SAGE, CTA /studio · M08 `Essay` IVORY + `microcopy.states.emergency` как примечание. Без имитации клиентов.

### `/studio` Творчество (10)
T01 `PortraitDiptych` DEEP GREEN · T02 `Quote` IVORY (kind lead) · T03–T06 — H3 «THE ART OF …», kind format, `format_availability: future_inactive` → подпись `microcopy.states.formats_in_development`, без активных действий. T03 `Essay` PAPER, T04 `Essay` MIST, T05 `PhotoSplit left` BURGUNDY, T06 `PhotoSplit right` INK · T07 `ArtBlock` IVORY: квадрат T07-P01, 2 CTA · T08 `Gallery` DEEP GREEN: T08-P01 + T08-P02 · T09 `Quote` PAPER, CTA /library · T10 `Essay` SAGE, CTA /library.

### `/contacts` Контакты (4)
C01 `ContactHero` INK: H1, текст, горизонтальное фото моря C01-P01 (focal 0.5/0.7) · C02 `Essay split` IVORY · C03 `StatusBand` SAGE — только текст «Подтверждённые ссылки… будут добавлены после согласования.», **никаких ссылок** · C04 `StatusBand` PAPER — availability short + CTA /meeting. Контакты не выдумывать (`requires_verified_contact`).

### `*` 404
H1 `microcopy.error404.h1`, body, CTA «На главную» → /, «В библиотеку» → /library.

---

## File Structure

```
package.json, vite.config.ts, tsconfig.json, vitest.config.ts, playwright.config.ts, .gitignore
index.html                         # template: lang=ru, robots noindex, preload fonts
public/robots.txt
public/fonts/*.woff2               # generated (Task 1)
public/img/<slot>-<w>.{avif,webp,jpg}   # generated (Task 3), gitignored
scripts/build-fonts.mjs            # TTF → WOFF2
scripts/build-content.ts           # plan JSON → src/content/site.json (whitelist)
scripts/build-images.mjs           # plan/assets → public/img + src/content/images.json
scripts/prerender.mjs              # dist/server entry → dist/<route>/index.html
scripts/check-dist.mjs             # forbidden strings / robots / route files
src/content/types.ts               # Site, Page, Block, Work, ImageAsset, Microcopy
src/content/site.json              # generated, committed
src/content/images.json            # generated, committed
src/content/index.ts               # typed accessors
src/lib/markdown.tsx               # Markdown → React
src/lib/typography.ts              # NBSP / quotes
src/lib/search.ts                  # library filter
src/styles/tokens.css, fonts.css, base.css
src/components/  Header, MobileMenu, Footer, SkipLink, Seo, ActionLink, Photo, Cover, Section, ExpandableText
src/blocks/      one file + .module.css per composition component (table above), registry.ts
src/pages/       PageRenderer.tsx, WorkPage.tsx, NotFound.tsx
src/App.tsx, src/routes.ts, src/entry-client.tsx, src/entry-server.tsx
tests/unit/*.test.ts(x), tests/e2e/*.spec.ts
```

---

### Task 1: Bootstrap проекта, токены, шрифты

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `index.html`, `public/robots.txt`, `scripts/build-fonts.mjs`, `src/styles/tokens.css`, `src/styles/fonts.css`, `src/styles/base.css`, `src/entry-client.tsx`, `src/App.tsx`
- Test: `tests/unit/smoke.test.tsx`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `test`, `lint`, `content`, `images`, `fonts`. CSS variables `--ivory … --pale`, `--display-font`, `--body-font`, `--margin` (80/32/23/16 по брейкпоинтам), `--reading-width: 735px`. Брейкпоинты: `@media (max-width: 1023px)` (tablet), `(max-width: 767px)` (mobile), `(max-width: 359px)` (320).

- [ ] **Step 1:** `git init`. Добавить `.gitignore`: `node_modules`, `dist`, `public/img`, `graphify-out/cache`. **Remote не добавлять.** Скаффолд Vite `react-ts` в корень. Поставить `react-router`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `sharp`, `wawoff2`, `tsx`, `eslint`.
- [ ] **Step 2:** Тест `smoke.test.tsx`: `render(<App/>)` в `MemoryRouter` — в документе есть `main#content`.
- [ ] **Step 3:** `npx vitest run tests/unit/smoke.test.tsx` → FAIL.
- [ ] **Step 4:** `tokens.css` — значения 1:1 из `plan/design_tokens.css` плюс переменные полей и брейкпоинтов. `build-fonts.mjs` конвертирует 6 TTF в `public/fonts/` и копирует `OFL.txt` в `public/fonts/licenses/`. `fonts.css` — `@font-face` с `font-display: swap`. `base.css` — reset, `body{font:400 clamp(16.5px,1.5vw,21px)/1.55 var(--body-font);color:var(--graphite)}`, стиль `:focus-visible`, `.visually-hidden`. `index.html`: `lang="ru"`, `<meta name="robots" content="noindex,nofollow">`, preload Cormorant 400 и Manrope 400. `robots.txt` = `Disallow: /`. `App` = `<main id="content" tabIndex={-1}>`.
- [ ] **Step 5:** `npm run fonts && npx vitest run` → PASS. `npm run build` → OK.
- [ ] **Step 6:** Commit `chore: bootstrap vite react app with tokens and fonts`.

### Task 2: Контентный pipeline (фильтрованный публичный payload)

**Files:**
- Create: `scripts/build-content.ts`, `src/content/types.ts`, `src/content/index.ts`, `src/content/site.json` (generated)
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces (`src/content/types.ts`):
  ```ts
  type Tone = 'ivory'|'paper'|'ink'|'burgundy'|'sage'|'graphite'|'tobacco'|'deep-green'|'mist'|'copper'|'pale';
  type Composition = 'wall'|'portrait-band'|'typographic-pause'|'montage'|'meeting-montage'|'horizon'
    |'portrait'|'hero'|'essay'|'photo-left'|'photo-right'|'quote'|'principles'|'status'|'facts'
    |'collection'|'articlecards'|'catalog'|'bookhero'|'contacthero'|'art';
  interface Action { label: string; route: string }
  interface Block { id: string; kind: string; heading: 'H1'|'H2'|'H3'; title: string; subtitle: string|null;
    body: string; mobileBody: string|null; expandLabel: string|null; actions: Action[];
    tone: Tone; composition: Composition; photos: string[]; workIds: string[]; note: string|null }
  interface Page { id: string; route: string; h1: string; seo: { title: string; description: string }; blocks: Block[] }
  interface Work { id: string; slug: string; route: string; title: string; subtitle: string|null; authorship: string;
    type: string; collection: string; excerpt: string|null; annotation: string|null; authorIntro: string|null;
    contents: string|null; categories: string[]; keywords: string[]; relatedIds: string[];
    availabilityLabel: string; cover: string|null; coverAlt: string|null; updatedAt: string|null }
  interface Site { siteName: string; navigation: {id:string;label:string;route:string}[]; pages: Page[];
    works: Work[]; workTemplate: {...}; microcopy: {...}; footer: {...} }
  ```
- `src/content/index.ts`: `site: Site`, `getPage(id: string): Page`, `getWorkBySlug(slug: string): Work|undefined`, `getWorks(ids: string[]): Work[]`, `visibleWorks: Work[]`.

- [ ] **Step 1: Failing tests** в `content.test.ts`:
  - `site.pages.length === 8`; `site.pages.flatMap(p=>p.blocks).length === 61`. Порядок ID на каждой странице равен `block_ids` из v0.4.
  - `visibleWorks.map(w=>w.id)` равно `['J01','J02','J03','J04','J05','NF18-02','NF18-03','NF18-08','S01-P12','S01-P06','NF18-05']`.
  - `JSON.stringify(site)` не содержит `chatgpt.com`, `libfile_`, `source_id`, `_internal`, `IMG_`, `canonical`. Ни у одного work нет ключа `body`/`bodyMarkdown`.
  - `getPage('home').blocks.find(b=>b.id==='H04S').body === 'Запись на индивидуальные консультации пока не открыта.'`. Тело M06 равно `availability.modules[0].body_markdown`.
  - `H01.tone==='ivory'`, `H02.tone==='burgundy'`, `H01.composition==='wall'`, `H06.composition==='montage'`, `H01.photos` = `['H01-P01','H01-P02']`, `L01.photos` = `['L01-P01']`.
  - Все `actions[].route` — внутренние (`/^\/[a-z\-/]*$/`) и ведут на известный маршрут или `/library/{slug}` видимого произведения.
  - `footer.privacy` и `footer.edition` — `{label, enabled:false}`.
- [ ] **Step 2:** `npx vitest run tests/unit/content.test.ts` → FAIL (нет site.json).
- [ ] **Step 3:** `build-content.ts` (`npm run content` = `tsx scripts/build-content.ts`). Скрипт читает 3 JSON из `plan/` и строит объекты **по белому списку** полей (не удалять запрещённые). `tone` берётся по hex из `block_layout.json` (`R06_<PAGE>_DESKTOP`) через обратную карту токенов. `composition` нормализует строки: `'R05 wall / C'→'wall'`, `'R05 portrait'→'portrait-band'`, `'R05 typographic pause'→'typographic-pause'`, `'R05 montage'→'montage'`, `'R05 meeting montage'→'meeting-montage'`, `'R05 horizon'→'horizon'`; остальные как есть. `photos` — слоты `photo_register`, у которых `slot.startsWith(block.id+'-P')`. Для блоков с `availability_binding` тело подставляется из `availability.modules` (A): `short` или `body_markdown`. `M08.note` = `microcopy.states.emergency`. Для T03–T06 `note` = `microcopy.states.formats_in_development`. Обложки: J01–J03 → `'J01'…`, иначе `null`. Скрипт падает (exit 1), если блоков ≠ 61.
- [ ] **Step 4:** `npm run content && npx vitest run tests/unit/content.test.ts` → PASS.
- [ ] **Step 5:** Commit `feat: filtered public content payload from R06 package`.

### Task 3: Изображения

**Files:**
- Create: `scripts/build-images.mjs`, `src/content/images.json` (generated), `src/components/Photo.tsx`, `src/components/Cover.tsx` (+ `.module.css`)
- Test: `tests/unit/photo.test.tsx`

**Interfaces:**
- Consumes: `Block.photos`, `Work.cover`.
- Produces: `images.json: Record<string, { w: number; h: number; focal: [number, number]; widths: number[]; alt: string }>`. `<Photo slot="H01-P01" sizes="(max-width:767px) 90vw, 675px" priority?: boolean className?/>` → `<picture>` с AVIF/WebP/JPEG `srcset`, `width`/`height`, `style.objectPosition = "${fx*100}% ${fy*100}%"`, `loading="lazy"` и `decoding="async"`, если не `priority`. `<Cover work={Work}/>` → реальная обложка (`object-fit: contain`) или типографическая плашка: «NOBLE FOX», `title`, «Обложка в подготовке»; фон INK для J04, SAGE для J05.

- [ ] **Step 1: Failing tests:** `Photo` с `priority` не имеет `loading="lazy"` и имеет `fetchpriority="high"`; у `Photo slot="C01-P01"` `object-position` = `50% 70%`; есть `<source type="image/avif">`; `alt` не пустой. `Cover` для J04 рендерит текст «Обложка в подготовке» и не содержит `<img>`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `build-images.mjs`: для каждого слота `photo_register` и обложек J01–J03 — ширины `[400, 800, 1200]` (не больше исходника), выход в `public/img/<id>-<w>.<ext>`. `focal` — из DESKTOP placement. `alt` — нейтральное описание по `role` из register без имён файлов (например `role` «Архитектура стены, фигура в пространстве» → «Ая Астея у монументальной стены»). Список alt вести в `scripts/alt.ru.json`, ключ — слот, чтобы его можно было отредактировать. Обложки: alt = `«Обложка журнала „{title}“»`.
- [ ] **Step 4:** `npm run images && npx vitest run tests/unit/photo.test.tsx` → PASS.
- [ ] **Step 5:** Commit `feat: responsive image pipeline and Photo/Cover components`.

### Task 4: Markdown и типографика

**Files:**
- Create: `src/lib/markdown.tsx`, `src/lib/typography.ts`
- Test: `tests/unit/markdown.test.tsx`

**Interfaces:**
- Produces: `typograph(text: string): string` — NBSP после однобуквенных и двухбуквенных предлогов и союзов (`в, к, с, о, у, и, а, на, по, за, из, от, до, не, ни, же` → `\u00A0`), NBSP перед `—`. Кавычки не менять: в источнике уже «ёлочки». `Markdown({ source: string, inline?: boolean }): JSX` — абзацы через `\n\n`, `**жирный**`, `*курсив*`, списки `- `. Без HTML и без ссылок: исходник ссылок не содержит, `[...](...)` выводится текстом.

- [ ] **Step 1: Failing tests:** `typograph('Я в Москве')` → `'Я в\u00A0Москве'`; `typograph('мир — это')` → `'мир\u00A0— это'`. Markdown F03 рендерит `<ul>` с 8 `<li>` и 8 `<strong>`. Markdown M02 — 4 `<p>`. Строка с `<script>` рендерится как текст.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Реализовать (без зависимостей, токенизатор ~80 строк). **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: minimal markdown renderer with russian typography`.

### Task 5: Каркас — Header, мобильное меню, Footer, Seo, ActionLink

**Files:**
- Create: `src/components/{Header,MobileMenu,Footer,SkipLink,Seo,ActionLink,Section,ExpandableText}.tsx` + `.module.css`, `src/routes.ts`; Modify: `src/App.tsx`
- Test: `tests/unit/layout.test.tsx`

**Interfaces:**
- Consumes: `site.navigation`, `site.microcopy.nav`, `site.footer`.
- Produces: `routes: { path: string; pageId?: string; workSlug?: string }[]` — все 8 страниц + 11 произведений + `*`. `<Section block={Block} as?: 'section'>` → `<section id={block.id} data-tone={tone} aria-labelledby={block.id+'-h'}>` с цветом фона и текста по tone. `<ActionLink action={Action}/>` → `<Link>` с подчёркиванием и стрелкой `↗`, min-height 44px; `<ActionLink disabled label reason/>` → `<span aria-disabled="true">`. `<Seo title description/>` выставляет `document.title` и `meta[name=description]`; при SSR пишет в контекст для prerender. `<ExpandableText full={string} short={string} expandLabel collapseLabel/>`: на ≤767px по умолчанию показывает short и кнопку `aria-expanded`; полный текст всегда в DOM (`hidden` до раскрытия на mobile), на desktop — только полный.

- [ ] **Step 1: Failing tests:**
  - Header: 8 ссылок с текстами из `microcopy.nav`; на `/library` ссылка «Библиотека» имеет `aria-current="page"`.
  - SkipLink: первый фокусируемый элемент, текст «Перейти к содержанию», `href="#content"`.
  - MobileMenu: кнопка «Открыть меню» → `aria-expanded="true"` и 8 ссылок видимы; `Escape` закрывает и фокус возвращается на кнопку; клик по ссылке закрывает меню.
  - Footer: «Ая Астея · Noble Fox», строка, права. «Конфиденциальность» и «NOBLE FOXX» не являются `<a>`. В футере нет `mailto:`, `http`.
  - ExpandableText: кнопка «Показать полностью» → полный текст видим и label «Свернуть».
- [ ] **Step 2:** Run → FAIL. **Step 3:** Реализовать. Header на desktop: подпись слева, навигация справа, Manrope 13px, линия-разделитель снизу. На ≤1023px — кнопка меню и полноэкранная панель (фон INK, ссылки Cormorant 32px). Focus trap внутри панели. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: site shell with accessible navigation and footer`.

### Task 6: Компоненты композиций и реестр

**Files:**
- Create: `src/blocks/*.tsx` + `.module.css` (21 компонент из таблицы «Анализ страниц»), `src/blocks/registry.ts`
- Test: `tests/unit/blocks.test.tsx`

**Interfaces:**
- Consumes: `Section`, `Photo`, `Cover`, `Markdown`, `ActionLink`, `ExpandableText`, `getWorks`.
- Produces: `resolveBlock(block: Block): React.ComponentType<{ block: Block }>`. Правило: сначала `composition` (`wall→HeroWall`, `portrait-band→PortraitBand`, `typographic-pause→TypographicPause`, `montage→Montage`, `meeting-montage→MeetingMontage`, `horizon→Horizon`, `photo-left/right→PhotoSplit`, `status→StatusBand`, `collection→CardCollection`, `articlecards→ArticleCards`, `catalog→Catalog`, `bookhero→BookHero`, `contacthero→ContactHero`, `art→ArtBlock`, `facts→Facts`, `quote→Quote`, `principles→Principles`, `hero→HeroPhoto`, `essay→Essay`). Для `portrait`: `kind==='gallery'` → `Gallery`, иначе `PortraitDiptych`. `C04` (essay + availability) → `StatusBand`. Заголовок рендерится тегом из `block.heading`. Ровно один H1 на страницу.

Общие правила вёрстки: сетка `grid-template-columns: repeat(12, 1fr); gap: 24px` внутри `max-width: 1280px` + `padding-inline: var(--margin)`. Вертикальные отступы блоков — `clamp(64px, 8vw, 120px)`. Фото-сплиты: 5/12 текст и 6/12 фото со смещением 1 колонку. На ≤767px фото идёт **над** текстом через CSS `order`, а DOM-порядок смысловой (заголовок → текст → фото). H2 — `clamp(35px, 5.2vw, 76px)/1.05` Cormorant 400, `letter-spacing: -0.015em`. Цитаты — Cormorant italic `clamp(32px, 4.8vw, 72px)/1.1`. Подписи и CTA — Manrope 13–15px. В `PhotoSplit` фото в рамке `aspect-ratio` по `w/h` из `images.json`.

- [ ] **Step 1: Failing tests:** для каждого из 61 блока `resolveBlock` возвращает компонент (не fallback), рендер без ошибок, `section#<ID>` существует. `HeroWall` рендерит `h1` и второе слово в `<em>`. `StatusBand` (H04S) содержит «Запись на индивидуальные консультации пока не открыта.» `CardCollection` (H05) — 5 `article`, 3 `<img>`. Для T03 видна подпись «Форматы в разработке.» и нет ссылок. `Principles` (F03) — `ul` с 8 пунктами.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Реализовать компоненты. Сверять каждый с `plan/previews/R06_<PAGE>_{DESKTOP,MOBILE}.jpg`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit по группам: `feat(blocks): home compositions`, `feat(blocks): editorial compositions`, `feat(blocks): library compositions`.

### Task 7: Страницы и маршрутизация

**Files:**
- Create: `src/pages/PageRenderer.tsx`, `src/pages/NotFound.tsx`; Modify: `src/App.tsx`, `src/routes.ts`
- Test: `tests/unit/pages.test.tsx`

**Interfaces:**
- Consumes: `resolveBlock`, `getPage`, `routes`.
- Produces: `<PageRenderer pageId: string/>`, `<NotFound/>`. `App` использует `<Routes>` из `routes`. При смене маршрута — scroll в начало и фокус на `#content`.

- [ ] **Step 1: Failing tests** (для каждого из 8 маршрутов через `MemoryRouter initialEntries`): ровно один `h1`, его текст = `page.h1`; ID секций по порядку = `block_ids`; `document.title` = `seo.title`. Для `/nope`: h1 «Страница не найдена», ссылки «На главную» и «В библиотеку».
- [ ] **Step 2:** FAIL → **Step 3:** реализовать → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: data-driven pages for 8 routes and 404`.

### Task 8: Библиотека — каталог с поиском и страница произведения

**Files:**
- Create: `src/lib/search.ts`, `src/blocks/Catalog.tsx` (заменить заглушку из Task 6), `src/pages/WorkPage.tsx`
- Test: `tests/unit/search.test.ts`, `tests/unit/library.test.tsx`

**Interfaces:**
- Produces: `normalize(s: string): string` (lowercase, `ё→е`, схлопывание пробелов); `filterWorks(works: Work[], q: { text: string; type: string | 'all' }): Work[]` — поиск по `title, subtitle, excerpt, annotation, keywords, categories`, сохраняет исходный порядок коллекции; `availableTypes(works): string[]` → `['Журналы','Статьи']` (из `categories[0]`, порядок как в `microcopy.filters.types`). `<WorkPage slug/>`.

- [ ] **Step 1: Failing tests:**
  - `filterWorks(visible, {text:'', type:'all'}).length === 11`; `{type:'Журналы'}` → 5; `{type:'Статьи'}` → 6.
  - `{text:'МАНДАЛ'}` → ids `['S01-P06','NF18-05']`; `{text:'эмоциональное'}` содержит `NF18-08`; `normalize('Ёлка')==='елка'`.
  - `{text:'zzz'}` → `[]`. Catalog показывает `empty_search` и кнопку «Сбросить фильтры»; после нажатия снова 11 карточек.
  - Catalog: `role="search"`, `<label>` «Поиск по библиотеке», placeholder из microcopy; группа фильтров — кнопки `aria-pressed`; счётчик в `aria-live="polite"` («Найдено: 11»). Ввод фильтрует без submit.
  - WorkPage `/library/autoportrait`: h1 «Автопортрет», обложка `<img>`, статус «В подготовке», `unavailable_invite`, блок «Другие произведения» с J02 (по `related_ids`), «К библиотеке» → /library. Нет текстов «Читать», «Скачать издание», «Слушать». Нет тела статьи.
  - `/library/library-guide` (J06, не видим) → 404.
- [ ] **Step 2:** FAIL → **Step 3:** реализовать. Состояние фильтра — локальный `useState`. Опционально синхронизировать с `?q=&type=` через `useSearchParams`. Загрузки и ошибки нет: данные статические, поэтому `loading`/`error` не рендерятся (YAGNI). Карточки каталога — ссылка на всю карточку, заголовок h3. → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: library catalog search/filter and work pages`.

### Task 9: Пре-рендеринг в статику

**Files:**
- Create: `src/entry-server.tsx`, `scripts/prerender.mjs`; Modify: `src/entry-client.tsx` (`hydrateRoot`), `package.json` (`build` = `npm run content && npm run images && vite build && vite build --ssr src/entry-server.tsx --outDir dist/server && node scripts/prerender.mjs`)
- Test: `tests/unit/prerender.test.ts`

**Interfaces:**
- Produces: `render(url: string): { html: string; title: string; description: string; status: 200|404 }` в `entry-server.tsx` (через `StaticRouter`). `prerender.mjs` пишет `dist/index.html`, `dist/<route>/index.html` для 7 страниц, `dist/library/<slug>/index.html` для 11 произведений, `dist/404.html`. В каждом — `<title>`, `<meta name="description">`, robots noindex. После записи удаляет `dist/server`.

- [ ] **Step 1: Failing test:** после `npm run build` (тест запускает `execSync`, тег `slow`) существуют 20 HTML-файлов (1 + 7 + 11 + 404). `dist/psychology/index.html` содержит `<h1` с «Психология» и `id="P12"`. `dist/404.html` содержит «Страница не найдена». Ни в одном файле нет `rel="canonical"`.
- [ ] **Step 2:** FAIL → **Step 3:** реализовать. Перед кодом свериться через Context7 с текущим API `StaticRouter` (react-router) и `vite build --ssr`. Гидратация без расхождений: `ExpandableText` на сервере рендерит desktop-состояние, переключение — через CSS media, без `window`. → **Step 4:** PASS, и в консоли `npm run preview` нет hydration warnings.
- [ ] **Step 5:** Commit `feat: prerender all routes to static html`.

### Task 10: Защитная проверка сборки

**Files:**
- Create: `scripts/check-dist.mjs`; Modify: `package.json` (`postbuild` = `node scripts/check-dist.mjs`)
- Test: сам скрипт + `tests/unit/check-dist.test.ts` (на временной папке с «грязным» файлом)

**Interfaces:**
- Produces: `checkDist(dir: string): string[]` — список нарушений; при непустом списке exit 1.

- [ ] **Step 1: Failing test:** временный `dist` с `index.html`, содержащим `chatgpt.com` → 1 нарушение. С `<a href="mailto:x">` → 1. Без robots noindex → 1. Чистый → `[]`.
- [ ] **Step 2:** FAIL → **Step 3:** проверки: запрещённые строки из Global Constraints во всех `*.html|*.js|*.json`; в каждом HTML есть `noindex,nofollow`; нет `mailto:`, `tel:`, `<form`, внешних `href="http`; `robots.txt` содержит `Disallow: /`; в `dist/` нет `.ttf`, `WEBSITE_DEVELOPER_COPY`. → **Step 4:** PASS, `npm run build` зелёный.
- [ ] **Step 5:** Commit `chore: guard build output against private data leaks`.

### Task 11: Responsive, доступность и визуальная приёмка (Playwright)

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/visual.spec.ts`
- Modify: CSS-модули по найденным расхождениям

**Interfaces:**
- Consumes: `npm run preview` (webServer в конфиге), список маршрутов из `src/routes.ts`.

- [ ] **Step 1: Тесты:**
  - `routes.spec`: для 20 URL × viewports `[1440, 768, 390, 320]` — статус 200 (404.html для `/nope`), `document.documentElement.scrollWidth <= window.innerWidth`, все `section[id]` в нужном порядке. Все `a[href^="/"]` ведут на существующие маршруты (crawl).
  - `a11y.spec`: `AxeBuilder` без нарушений `serious/critical` на каждом маршруте (1440 и 390). Клавиатура: Tab с начала страницы → skip link → Enter → фокус в `#content`. На 390 меню открывается Enter, закрывается Escape.
  - Кликабельные элементы ≥44×44 (bounding box) на 390.
  - `visual.spec`: full-page скриншоты 1440 и 390 для 8 страниц сохраняются в `test-results/` для ручного сравнения с `plan/previews/`. Не pixel-diff: живой текст ≠ JPEG.
- [ ] **Step 2:** `npx playwright test` → зафиксировать падения.
- [ ] **Step 3:** Исправить вёрстку (переносы длинных заголовков через `overflow-wrap: anywhere` только для H1/H2 на ≤359px, `hyphens: manual`; пересмотреть сетки 5 → 2 → 1).
- [ ] **Step 4:** `npx playwright test` → PASS. Lighthouse (локально, mobile) на `/` и `/library`: LCP ≤2.5s, CLS ≤0.1 — записать цифры в `docs/QA.md` как измеренные локально.
- [ ] **Step 5:** Commit `test: responsive, a11y and visual QA across 1440/768/390/320`.

### Task 12: Документация передачи

**Files:**
- Create: `docs/QA.md` (чек-лист 61 ID, открытые вопросы из §9 главы арт-дирекции), `README.md` (как собрать и где лежит `dist/`, напоминание «не публиковать»); Modify: `CLAUDE.md` (фактические команды)
- [ ] **Step 1:** Записать в `docs/QA.md` таблицу «блок → проверено desktop/mobile/768/320» и открытые вопросы: J02/J03 названия, J04/J05 обложки, права на фото, alt-тексты на утверждение автору, Prata, подтверждённые контакты.
- [ ] **Step 2:** `graphify update .` для обновления графа.
- [ ] **Step 3:** Commit `docs: QA checklist and handover notes`.

---

## Порядок и зависимости

Task 1 → 2 → (3, 4 параллельно) → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12. Tasks 3 и 4 независимы. Внутри Task 6 группы компонентов (home / editorial / library) можно делать параллельно после общего `Section`/`registry`.
