import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const locales = [
  {
    path: '/',
    items: [
      [
        'What is Project Gameface?',
        'A free, open-source accessibility tool that maps head movements and facial gestures to mouse and keyboard actions.',
      ],
      [
        'Is Project Gameface free?',
        'Yes. The source code is available under the Apache 2.0 license.',
      ],
      [
        'Do I need a special camera?',
        'No dedicated tracking device is required. Project Gameface uses a regular webcam.',
      ],
      [
        'Can I use Project Gameface for gaming?',
        'Yes, you can assign gestures to mouse and keyboard actions in games. Compatibility and the experience depend on the specific game and configuration.',
      ],
      [
        'Is my camera image sent over the internet?',
        'Facial gesture recognition runs locally using a model bundled with the desktop application.',
      ],
      [
        'Can I customize the controls?',
        'Yes. You can choose gestures, adjust their trigger thresholds, change cursor sensitivity and save different control profiles.',
      ],
      [
        'Which operating systems are supported?',
        'The project currently documents a Windows application. Exact minimum hardware and Windows version requirements have not been established.',
      ],
    ],
  },
  {
    path: '/ru/',
    items: [
      [
        'Что такое Project Gameface?',
        'Бесплатный инструмент доступности с открытым исходным кодом для управления мышью и клавиатурой движениями головы и лицевыми жестами.',
      ],
      [
        'Бесплатно ли приложение?',
        'Да. Исходный код доступен под лицензией Apache 2.0.',
      ],
      [
        'Нужна ли специальная камера?',
        'Специализированный трекер не нужен. Приложение использует обычную веб-камеру.',
      ],
      [
        'Можно ли использовать Project Gameface в играх?',
        'Да, лицевые жесты можно назначать на действия мыши и клавиатуры в играх. Возможности управления зависят от игры и конфигурации.',
      ],
      [
        'Передаётся ли изображение с камеры в интернет?',
        'Распознавание лицевых жестов выполняется локально с помощью модели, входящей в состав приложения.',
      ],
      [
        'Можно ли настроить управление индивидуально?',
        'Да. Можно выбирать жесты, настраивать пороги срабатывания, скорость и плавность курсора и сохранять профили управления.',
      ],
      [
        'Какие операционные системы поддерживаются?',
        'В текущей документации проекта заявлена поддержка Windows. Точные минимальные характеристики оборудования и версия Windows пока не определены.',
      ],
    ],
  },
] as const;

for (const { path, items } of locales) {
  test.describe(path, () => {
    test('serves seven localized answers and toggles each with a mouse without JavaScript', async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response && response.ok()).toBe(true);
      const html = await response?.text();
      const faq = page.getByRole('region', { name: 'FAQ' });
      await expect(faq.locator('summary')).toHaveText(
        items.map(([question]) => question),
      );

      for (const [question, answer] of items) {
        expect(html).toContain(answer);
        const trigger = faq.getByText(question, { exact: true });
        const content = faq.getByText(answer, { exact: true });
        await expect(content).toBeHidden();
        await trigger.click();
        await expect(content).toBeVisible();
        await trigger.click();
        await expect(content).toBeHidden();
      }
    });

    test('the desktop anchor and keyboard disclosures preserve focus and independent state', async ({
      page,
    }) => {
      await page.goto(path);
      const header = page.getByRole('banner');
      await header
        .getByRole('link', { name: 'FAQ', exact: true })
        .press('Enter');
      await expect(page).toHaveURL(path + '#faq');
      const heading = page.getByRole('heading', { name: 'FAQ', level: 2 });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect((await heading.boundingBox())!.y).toBeGreaterThan(
        (await header.boundingBox())!.height,
      );

      const faq = page.getByRole('region', { name: 'FAQ' });
      const [[firstQuestion, firstAnswer], [secondQuestion, secondAnswer]] =
        items;
      const first = faq.locator('summary').filter({ hasText: firstQuestion });
      const second = faq.locator('summary').filter({ hasText: secondQuestion });
      await page.keyboard.press('Tab');
      await expect(first).toBeFocused();
      await expect(first).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Space');
      await expect(first).toBeFocused();
      await expect(first.locator('[data-plus-stroke]')).toHaveCSS(
        'display',
        'none',
      );
      await expect(faq.getByText(firstAnswer, { exact: true })).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(second).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(second).toBeFocused();
      await expect(faq.getByText(secondAnswer, { exact: true })).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(second).toBeFocused();
      await expect(second.locator('[data-plus-stroke]')).not.toHaveCSS(
        'display',
        'none',
      );
      await expect(faq.getByText(secondAnswer, { exact: true })).toBeHidden();
      await expect(faq.getByText(firstAnswer, { exact: true })).toBeVisible();
    });

    test.describe('touch navigation and reflow', () => {
      test.use({ hasTouch: true, viewport: { width: 320, height: 640 } });

      test('the mobile link scrolls past the menu and the answers fit with enlarged text', async ({
        page,
      }) => {
        await page.goto(path);
        const header = page.getByRole('banner');
        await header.locator('summary').tap();
        const link = header.getByRole('link', { name: 'FAQ', exact: true });
        await link.tap();
        await expect(page).toHaveURL(path + '#faq');
        const heading = page.getByRole('heading', { name: 'FAQ', level: 2 });
        await expect(heading).toBeInViewport();
        const menu = link.locator('..');
        const menuBox = (await menu.boundingBox())!;
        expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(
          menuBox.y + menuBox.height,
        );
        await header.locator('summary').tap();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(320);

        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        const faq = page.getByRole('region', { name: 'FAQ' });
        for (const [question, answer] of items) {
          await faq.getByText(question, { exact: true }).tap();
          await expect(faq.getByText(answer, { exact: true })).toBeVisible();
        }
        const { scrollWidth, clientWidth } = await faq.evaluate((section) => ({
          scrollWidth: section.scrollWidth,
          clientWidth: section.clientWidth,
        }));
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
        for (const [question, answer] of items) {
          await faq.getByText(question, { exact: true }).tap();
          await expect(faq.getByText(answer, { exact: true })).toBeHidden();
        }
      });
    });

    test.describe('opened FAQ accessibility', () => {
      test.use({
        javaScriptEnabled: true,
        viewport: { width: 320, height: 800 },
      });

      test('passes axe with an answer open after using the mobile link', async ({
        page,
      }) => {
        await page.goto(path);
        const header = page.getByRole('banner');
        await header.locator('summary').click();
        const link = header.getByRole('link', { name: 'FAQ', exact: true });
        await link.click();
        await expect(page).toHaveURL(path + '#faq');
        await expect(link).toBeHidden();
        const faq = page.getByRole('region', { name: 'FAQ' });
        const [question, answer] = items[0];
        await faq.getByText(question, { exact: true }).click();
        await expect(faq.getByText(answer, { exact: true })).toBeVisible();
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations).toEqual([]);
      });
    });
  });
}
