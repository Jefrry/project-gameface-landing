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

[GitHub Actions](.github/workflows/ci.yml) запускает проверки на pull request и при изменениях в `main`. Playwright проверяет собранный сайт, включая axe для EN/RU и SEO в обоих режимах. Ошибки видны в журнале задания и аннотациях GitHub. Отчёт `playwright-report` доступен в Artifacts запуска, в том числе при падении тестов. Успешный запуск также сохраняет `gameface-prelaunch` с содержимым `dist/`.

## Предварительная версия

Сборка `pnpm build` записывает страницы в `dist/`. Обе содержат `noindex`, а `robots.txt` разрешает роботам прочитать эту директиву. `sitemap.xml` включает только канонические адреса EN и RU. Предварительный `robots.txt` не объявляет карту сайта. Кнопка загрузки Windows пока отключена. Шрифт Inter поставляется локально с лицензией [SIL Open Font License 1.1](public/assets/inter-OFL.txt).

### Локальная проверка готовности к индексации

```sh
pnpm build:indexing-check
pnpm preview:indexing-check
```

Этот режим собирает отдельный каталог `dist-indexing-check/` и обслуживает его на [http://127.0.0.1:4322/](http://127.0.0.1:4322/). У `/` и `/ru/` нет `noindex`, а `robots.txt` объявляет sitemap на каноническом домене. Каталог предназначен для локальных проверок. Снятие ограничения на публичном сайте требует работающего скачивания и отдельного согласования публикации.

`pnpm test tests/seo.spec.ts` проверяет обе страницы и файлы сборки в обоих режимах.

### Аудит Lighthouse

Соберите обе версии и запустите `pnpm preview --host 127.0.0.1` и `pnpm preview:indexing-check` в отдельных терминалах. С установленным Chrome выполните из корня проекта в Bash.

```bash
mkdir -p lighthouse-reports
for locale in en ru; do
  route=/
  if [ "$locale" = ru ]; then route=/ru/; fi
  for profile in mobile desktop; do
    preset=()
    if [ "$profile" = desktop ]; then preset=(--preset=desktop); fi
    pnpm dlx lighthouse@13.0.1 "http://127.0.0.1:4321$route" "${preset[@]}" \
      --only-categories=performance,accessibility,seo --chrome-flags=--headless \
      --output=json --output-path="lighthouse-reports/prelaunch-$locale-$profile.json" || exit
    pnpm dlx lighthouse@13.0.1 "http://127.0.0.1:4322$route" "${preset[@]}" \
      --only-categories=seo --chrome-flags=--headless \
      --output=json --output-path="lighthouse-reports/indexing-$locale-$profile.json" || exit
  done
done
```

Сравните результаты с целями Performance ≥ 95, Accessibility 100 и SEO 100. Цель SEO проверяется в режиме готовности к индексации, поскольку предварительная сборка намеренно содержит `noindex`. Lighthouse измеряет лабораторные LCP, CLS и TBT. Полевые LCP, INP и CLS оцениваются по данным посетителей после запуска. [Результаты финальной проверки](.scratch/landing/issues/08-final-ci-and-build.md), [Lighthouse CLI](https://github.com/GoogleChrome/lighthouse#using-the-node-cli).

### Подготовка к раздаче через Nginx и HTTPS

1. Выполните `pnpm test` или скачайте `gameface-prelaunch` из успешного запуска CI. Для передачи владельцу упакуйте содержимое `dist/` целиком с сохранением структуры каталогов. В корне архива должны находиться `index.html`, `ru/index.html`, `robots.txt`, `sitemap.xml`, `assets/` и `_astro/`. Используйте предварительную сборку с `noindex`.
2. При согласованном размещении распакуйте архив в отдельный каталог релиза, доступный Nginx на чтение. В HTTPS-виртуальном хосте укажите этот каталог в `root`, установите `index index.html` и используйте `location / { try_files $uri $uri/ =404; }`. Сохраните стандартные MIME-типы Nginx для ресурсов и включите сжатие HTML, CSS, JS, SVG и XML. Node.js для раздачи файлов не нужен. [Директива `try_files`](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files).
3. После согласования DNS и сертификата для `gameface.jefrry.dev` проверьте конфигурацию через `nginx -t`. Перед переключением сохраните предыдущий каталог релиза для отката. После переключения проверьте HTTPS и коды `200` для `/`, `/ru/`, `/robots.txt`, `/sitemap.xml` и `/assets/social-card.png`, код `404` для `/en/`, а также `noindex` в обеих страницах. Публичный запуск и включение индексации согласуются отдельно после реализации скачивания.

### Подтверждение владения после согласованного запуска

При сборке можно задать переменные окружения `GOOGLE_SITE_VERIFICATION` и `YANDEX_SITE_VERIFICATION`. Передавайте значение атрибута `content`, выданное сервисом для соответствующего метатега. Сборка добавит `google-site-verification` и `yandex-verification` в HTML обеих страниц только при заданных значениях. В Google Search Console способ с метатегом относится к ресурсу с префиксом URL. [Инструкция Google Search Console](https://support.google.com/webmasters/answer/9008080?hl=ru), [инструкция Яндекс.Вебмастера](https://yandex.com/support/webmaster/en/service/rights).

Подтверждение в кабинетах и отправка sitemap выполняются отдельно после согласованного публичного запуска.
