# QA — responsive, доступность, визуальная приёмка (R06)

## Как запускать

| Команда | Что делает |
|---|---|
| `npm test` | только unit (vitest, `tests/unit/**`) |
| `npm run test:e2e` | Playwright (Chromium): `npm run build`, затем `scripts/serve-dist.mjs` на `127.0.0.1:4173` |
| `E2E_SKIP_BUILD=1 npm run test:e2e` | то же без сборки (берёт текущий `dist/`) |
| `E2E_WEBKIT=1 npm run test:e2e` | плюс WebKit-smoke на 390 (`tests/e2e/webkit.spec.ts`) — см. ограничения ниже |
| `npm run serve:dist` | тот же статический сервер вручную (только localhost) |

`vite preview` для e2e **не используется**: он отдаёт корневой `index.html` на глубокие ссылки, что даёт ложные hydration mismatch.
`scripts/serve-dist.mjs` отдаёт `/x` и `/x/` → `dist/x/index.html`, неизвестные пути → `dist/404.html` со статусом **404**, сжимает текстовые ресурсы (br/gzip), как любой продакшн-хостинг.
Если на порту 4173 уже слушает сервер, Playwright использует его (`reuseExistingServer`) — убедитесь, что он отдаёт свежую сборку.

## Что проверяется (`tests/e2e/`)

- `routes.spec.ts` — 20 URL (8 страниц, 11 произведений, `/nope`) × 1440/768/390/320: статус 200 (для `/nope` — 404 и H1 «Страница не найдена»), ровно один `h1`, нет горизонтального переполнения, `main section[id]` идут в порядке блоков v0.4, ни одной ошибки консоли / pageerror / hydration-предупреждения / 4xx-подресурса; на ≥360px ни одно слово в `h1–h3` не разорвано посередине. Crawl всех `a[href^="/"]` → только существующие маршруты (и существующие якоря). Прямые HTTP-запросы ко всем маршрутам со слешем и без.
- `a11y.spec.ts` — axe (wcag2a/aa, 2.1, 2.2aa) без нарушений serious/critical на всех 20 URL при 1440 и 390; Tab → skip link → Enter → фокус на `#content`; доступное имя логотипа «NOBLE FOX Ая Астея»; мобильное меню (390): Enter открывает, фокус на первом пункте, фон `inert`, Tab циклится внутри меню и кнопки, Escape закрывает и возвращает фокус; переход из меню; все интерактивные элементы на 390 ≥ 44×44 (для карточек с растянутой ссылкой считается зона карточки).
- `visual.spec.ts` — full-page скриншоты 1440 и 390 (8 страниц + произведение + 404) в `test-results/visual/` для ручной сверки с `plan/previews/`. Не pixel-diff. В git не попадают.

## Lighthouse (mobile)

**Измерено локально, 20.12.2026, не production.** Lighthouse 13.9.1, `--only-categories=performance`, профиль mobile по умолчанию (симулированный троттлинг — Slow 4G, 4× CPU), headless Chrome for Testing 161, статика из `dist/` через `scripts/serve-dist.mjs` (br-сжатие), localhost. По 3 прогона, все три совпали.

| URL | LCP | CLS | FCP | TBT | Performance |
|---|---|---|---|---|---|
| `/` | **2.6 s** | 0.006 | 0.8 s | 0 ms | 97 |
| `/library` | **2.2 s** | 0 | 0.8 s | 0 ms | 99 |

- Цель CLS ≤ 0.1 выполнена на обеих страницах. LCP ≤ 2.5 s: `/library` — да; `/` — **2.6 s, на 0.1 s выше цели**.
- LCP-элемент `/` — фото H01-P01 (`fetchpriority=high`, не lazy, есть в исходном HTML). До этой задачи LCP на `/` был 4.0 s (несжатый JS 360 КБ от тестового сервера + 800w-файл 159 КБ); сжатие на сервере и вариант 600w (87 КБ) дали 2.6 s.
- Что ещё конкурирует за канал до LCP: шрифты Cormorant Garamond (400 — 112 КБ, preload; 700 — 108 КБ; 400 italic — 79 КБ) не урезаны по набору символов. Рекомендация: subsetting до латиницы + кириллицы (`unicode-range`) — вероятно, этого хватит для ≤ 2.5 s. В этой задаче не сделано (меняет шрифтовый пайплайн).
- INP не измеряется лабораторным Lighthouse; TBT = 0 ms.
- Числа с реального хостинга (TTFB, CDN, HTTP/2) могут отличаться в любую сторону.

## Браузеры

- Chromium (Playwright 1.66.1, Chrome for Testing 161) — полный прогон.
- WebKit: `npx playwright install webkit` на macOS 14 скачивает замороженную сборку (`webkit_mac14_arm64_special-2251`), которая не открывает страницы с Playwright 1.66 (`Protocol error (Page.overrideSetting): Unknown setting: PushAPIEnabled`). Поэтому проект `webkit` включается только по `E2E_WEBKIT=1`. Safari iOS не проверен — нужна ручная проверка на устройстве или CI на более новой macOS.
