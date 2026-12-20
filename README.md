# Ая Астея · Noble Fox — статический сайт (R06)

Закрытый предпросмотр. **Не публиковать**, не пушить в публичный remote, не деплоить публично. Весь `plan/` конфиденциален.

Статический React-фронтенд (Vite + React + TypeScript + React Router), без бекенда, форм, авторизации и CMS. 8 маршрутов, 11 страниц произведений, 404; 61 блок по ID из v0.4.

## Требования
- Node.js 24, npm.
- Папка `plan/` (пакет передачи R06; в `.gitignore`, в репозиторий не попадает). Без неё нельзя пересобрать контент и картинки: `content` читает `plan/WEBSITE_DEVELOPER_COPY_v0.4.json`, `images` — `plan/assets/`, `fonts` — `plan/fonts/`.

## Команды
| Команда | Назначение |
|---|---|
| `npm install` | зависимости |
| `npm run dev` | dev-сервер Vite |
| `npm run build` | `tsc` → `content` → `images` → клиентская и SSR-сборка → prerender; затем автоматически `postbuild` |
| `npm run preview` | `vite preview` (для глубоких ссылок лучше `serve:dist`) |
| `npm run serve:dist` | локальный статический сервер для `dist/` (127.0.0.1:4173) |
| `npm test` | unit (vitest) |
| `npm run test:e2e` | Playwright: сборка + e2e/axe/visual, см. [docs/QA.md](docs/QA.md) |
| `npm run lint` | ESLint |
| `npm run content` | публичный payload `src/content/` из `plan/` без внутренних полей |
| `npm run images` | AVIF/WebP/JPEG варианты фото в `public/img/` |
| `npm run fonts` | WOFF2 шрифтов в `public/fonts/` |

## Результат сборки
Готовый сайт — `dist/` (в `.gitignore`). Каждый маршрут — свой `index.html` (`dist/about/index.html` и т. д.), поэтому глубокие ссылки работают на любом статическом хостинге без rewrite. Неизвестные пути отдаются из `dist/404.html` (хостинг должен отвечать им со статусом 404).

`npm run build` в конце запускает leak guard (`postbuild` → `scripts/check-dist.mjs`): сборка падает, если в `dist/` найдены запрещённые строки (`chatgpt.com`, `source_id`, `_internal`, `IMG_`, `legacy_id_map`, `release_policy`, `author_review` и др.), нет `noindex` или появился canonical.

## Ограничения
- `noindex` и `robots.txt` — не защита. Хостинг обязан закрывать доступ (авторизация/allow-list).
- Запись, оплата, формы, email, соцссылки, Privacy и NOBLE FOXX в футере отключены. Действия «Читать/Скачать/Слушать» не рендерятся.
- Открытые вопросы и результаты проверок: [docs/QA.md](docs/QA.md). Правила проекта: [CLAUDE.md](CLAUDE.md).
