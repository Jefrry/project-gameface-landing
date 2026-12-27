import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const translations = [
  {
    path: '/',
    title: 'Make your computer work for you',
    link: 'Features',
    menu: 'Menu',
    cards: [
      ['Cursor control', 'Move the mouse cursor with head movements.'],
      ['Mouse actions', 'Assign facial gestures to mouse actions.'],
      ['Keyboard actions', 'Press keys using facial gestures.'],
      [
        'Flexible settings',
        'Adjust gesture sensitivity, cursor speed and smoothing.',
      ],
      [
        'Control profiles',
        'Create different configurations for everyday use and gaming.',
      ],
      ['Local processing', 'Facial gestures are recognized on your computer.'],
    ],
  },
  {
    path: '/ru/',
    title: 'Возможности',
    link: 'Возможности',
    menu: 'Меню',
    cards: [
      ['Управление курсором', 'Перемещайте курсор движениями головы.'],
      ['Управление мышью', 'Назначайте лицевые жесты на действия мыши.'],
      [
        'Управление клавиатурой',
        'Выполняйте нажатия клавиш с помощью лицевых жестов.',
      ],
      [
        'Гибкая настройка',
        'Настраивайте чувствительность жестов, скорость и плавность курсора.',
      ],
      [
        'Профили управления',
        'Создавайте разные конфигурации для работы и игр.',
      ],
      [
        'Локальная обработка',
        'Распознавание лицевых жестов происходит на вашем компьютере.',
      ],
    ],
  },
] as const;

for (const copy of translations) {
  test.describe(copy.path, () => {
    test('shows six localized features in order without JavaScript', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const features = page.getByRole('region', { name: copy.title });
      await expect(features.getByRole('heading', { level: 2 })).toHaveText(
        copy.title,
      );
      const cards = features.getByRole('listitem');
      await expect(cards).toHaveCount(6);
      await expect(cards.getByRole('heading', { level: 3 })).toHaveText(
        copy.cards.map(([title]) => title),
      );
      for (const [title, description] of copy.cards) {
        const card = cards.filter({
          has: page.getByRole('heading', { name: title, exact: true }),
        });
        await expect(
          card.getByText(description, { exact: true }),
        ).toBeVisible();
      }
    });

    test('reflows the cards into one, two or three columns', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await page.evaluate(() => document.fonts.ready);
      const cards = page
        .getByRole('region', { name: copy.title })
        .getByRole('listitem');
      await expect(cards).toHaveCount(6);

      for (const [width, rows] of [
        [320, 6],
        [460, 6],
        [461, 3],
        [720, 3],
        [721, 2],
        [1440, 2],
      ]) {
        await page.setViewportSize({ width, height: 900 });
        const rowCount = await cards.evaluateAll(
          (elements) =>
            new Set(
              elements.map((element) => element.getBoundingClientRect().top),
            ).size,
        );
        expect(rowCount, `Rows at ${width}px`).toBe(rows);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    });

    test('the desktop anchor brings the heading below the sticky header without JavaScript', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(copy.path);
      const header = page.getByRole('banner');
      const link = header.getByRole('link', { name: copy.link, exact: true });
      const heading = page.getByRole('heading', { name: copy.title, level: 2 });
      await expect(link).toHaveAttribute('href', '#features');
      await link.press('Enter');
      await expect(page).toHaveURL(copy.path + '#features');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect(
        await header.evaluate((element) => element.getBoundingClientRect().top),
      ).toBe(0);
      expect(
        await heading.evaluate(
          (element) => element.getBoundingClientRect().top,
        ),
      ).toBeGreaterThan(
        await header.evaluate(
          (element) => element.getBoundingClientRect().bottom,
        ),
      );
    });

    test('the mobile disclosure and its link remain usable without JavaScript', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(copy.path);
      const menu = page.getByRole('banner').locator('summary');
      const link = page
        .getByRole('banner')
        .getByRole('link', { name: copy.link, exact: true });
      await expect(link).toBeHidden();
      await expect(menu).toHaveAccessibleName(copy.menu);
      await menu.press('Enter');
      await expect(link).toBeVisible();
      await link.press('Enter');
      await expect(page).toHaveURL(copy.path + '#features');
      const heading = page.getByRole('heading', { name: copy.title, level: 2 });
      await expect(heading).toBeFocused();
      expect(
        await heading.evaluate(
          (element) => element.getBoundingClientRect().top,
        ),
      ).toBeGreaterThan(
        await link.evaluate(
          (element) => element.getBoundingClientRect().bottom,
        ),
      );
    });

    test.describe('mobile menu with JavaScript', () => {
      test.use({
        javaScriptEnabled: true,
        viewport: { width: 320, height: 800 },
      });

      test('closes on Escape or link selection and sends focus to the right place', async ({
        page,
      }) => {
        await page.goto(copy.path);
        const menu = page.getByRole('banner').locator('summary');
        const link = page
          .getByRole('banner')
          .getByRole('link', { name: copy.link, exact: true });

        await menu.press('Space');
        await expect(menu).toBeFocused();
        await expect(link).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(menu).toBeFocused();
        await expect(link).toBeHidden();

        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(copy.path + '#features');
        await expect(link).toBeHidden();
        const heading = page.getByRole('heading', {
          name: copy.title,
          level: 2,
        });
        await expect(heading).toBeFocused();
        expect(
          await heading.evaluate(
            (element) => element.getBoundingClientRect().top,
          ),
        ).toBeGreaterThan(
          await page
            .getByRole('banner')
            .evaluate((element) => element.getBoundingClientRect().bottom),
        );
      });

      test('the open mobile menu passes automated accessibility checks', async ({
        page,
      }) => {
        await page.goto(copy.path);
        const header = page.getByRole('banner');
        await header.locator('summary').click();
        await expect(
          header.getByRole('link', { name: copy.link, exact: true }),
        ).toBeVisible();
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations).toEqual([]);
      });
    });
  });
}
