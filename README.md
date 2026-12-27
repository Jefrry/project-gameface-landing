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

`pnpm format` форматирует исходники. Команда `pnpm test` собирает сайт в обоих режимах и запускает Playwright. Preview-серверы используют порты 4321 и 4322. Для параллельной работы можно задать первый из двух соседних свободных портов через `PLAYWRIGHT_PORT`.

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

Сборка `pnpm build` записывает страницы в `dist/`. Обе содержат `noindex`, а `robots.txt` разрешает роботам прочитать эту директиву. `sitemap.xml` включает только канонические адреса EN и RU. Предварительный `robots.txt` не объявляет карту сайта. Кнопка загрузки Windows пока отключена. Шрифт Inter поставляется локально с лицензией [SIL Open Font License 1.1](public/assets/inter-OFL.txt).

### Локальная проверка готовности к индексации

```sh
pnpm build:indexing-check
pnpm preview:indexing-check
```

Этот режим собирает отдельный каталог `dist-indexing-check/` и обслуживает его на [http://127.0.0.1:4322/](http://127.0.0.1:4322/). У `/` и `/ru/` нет `noindex`, а `robots.txt` объявляет sitemap на каноническом домене. Каталог предназначен для локальных проверок. Снятие ограничения на публичном сайте требует работающего скачивания и отдельного согласования публикации.

`pnpm test tests/seo.spec.ts` проверяет обе страницы и файлы сборки в обоих режимах.

### Подтверждение владения после согласованного запуска

При сборке можно задать переменные окружения `GOOGLE_SITE_VERIFICATION` и `YANDEX_SITE_VERIFICATION`. Передавайте значение атрибута `content`, выданное сервисом для соответствующего метатега. Сборка добавит `google-site-verification` и `yandex-verification` в HTML обеих страниц только при заданных значениях. В Google Search Console способ с метатегом относится к ресурсу с префиксом URL. [Инструкция Google Search Console](https://support.google.com/webmasters/answer/9008080?hl=ru), [инструкция Яндекс.Вебмастера](https://yandex.com/support/webmaster/en/service/rights).

Подтверждение в кабинетах и отправка sitemap выполняются отдельно после согласованного публичного запуска.
