# 09. Ссылка на скачивание для Windows

**Status:** ready-for-human

## Критерии приёмки

- [x] Кнопки первого экрана и финального блока на `/` и `/ru/` ведут на [указанный ZIP последнего релиза](https://github.com/Jefrry/project-gameface/releases/latest/download/project-gameface-windows-x64.zip).
- [x] Обе ссылки доступны с клавиатуры и без JavaScript.
- [ ] GitHub отдаёт ZIP по указанному адресу.

## Проверка

Обе статические сборки, проверка типов, ESLint, форматирование изменённых исходников и 73 сценария Playwright в Edge прошли. Тесты проверяют точный адрес каждой ссылки, не загружая ZIP.

GitHub возвращает HTTP 404. В [релизе v0.6.1](https://github.com/Jefrry/project-gameface/releases/tag/v0.6.1) файл опубликован под именем `project_gameface_0.6.1.zip`. Для скачивания по указанному адресу в последнем релизе должен быть файл `project-gameface-windows-x64.zip`.
