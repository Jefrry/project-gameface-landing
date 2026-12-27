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

`pnpm format` форматирует исходники. Playwright самостоятельно собирает сайт и запускает preview на порту 4321. Освободите этот порт перед запуском тестов. При необходимости можно задать `PLAYWRIGHT_CHROMIUM_CHANNEL=msedge` или `chrome` для установленного браузера.

Сборка сохраняет статические страницы и ресурсы в `dist/`. Готовые страницы работают без JavaScript. Playwright проверяет навигацию между языками, основные элементы первого экрана, клавиатурный переход в основной контент, адаптивность и доступность с axe.

## Предварительная версия

У обеих страниц установлен `noindex`. Кнопка загрузки Windows пока отключена. Остальные секции добавляются в следующих задачах. Шрифт Inter поставляется локально с лицензией [SIL Open Font License 1.1](public/assets/inter-OFL.txt).
