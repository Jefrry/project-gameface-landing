# Project Gameface Landing

Статический лендинг Project Gameface. Английская версия доступна по `/`, русская по `/ru/`.

## Локальный запуск

Установите Node.js 24 LTS и pnpm 12.6.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Сервер разработки доступен по адресу [http://localhost:4321/](http://localhost:4321/).

## Проверки и сборка

```sh
pnpm typecheck
pnpm lint
pnpm format:check
pnpm exec playwright install chromium
pnpm test
pnpm build
pnpm preview
```

`pnpm format` форматирует исходники. Команда `pnpm test` собирает сайт и запускает Playwright. Освободите порт 4321 перед запуском, его использует preview.

### Быстрый запуск Playwright на Windows

Пример для PowerShell с установленным Edge. Команда проверяет сценарий раскрытия мобильного меню в обеих локализациях и останавливается после первого сбоя.

```powershell
$env:PLAYWRIGHT_CHROMIUM_CHANNEL = 'msedge'
pnpm test tests/features.spec.ts -g 'mobile disclosure' --max-failures=1
```

Для проверок статического HTML JavaScript по умолчанию отключён. В группе тестов с axe включите его через `test.use({ javaScriptEnabled: true })`, чтобы axe мог запуститься в странице.

### CI

[GitHub Actions](.github/workflows/ci.yml) запускает проверки типов, линтинга, форматирования, сборки и Playwright на pull request и при изменениях в `main`. Статическая сборка сохраняет страницы и ресурсы в `dist/`.

## Предварительная версия

У обеих страниц установлен `noindex`. Кнопка загрузки Windows пока отключена. Остальные секции добавляются в следующих задачах. Шрифт Inter поставляется локально с лицензией [SIL Open Font License 1.1](public/assets/inter-OFL.txt).
