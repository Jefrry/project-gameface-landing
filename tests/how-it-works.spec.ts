import { expect, test } from '@playwright/test';

const translations = [
  {
    path: '/',
    features: 'Make your computer work for you',
    how: 'How it works',
    uses: 'Use it your way',
    steps: [
      ['Connect a webcam', 'Use a regular built-in or external webcam.'],
      [
        'Customize your controls',
        'Choose comfortable facial gestures and adjust their sensitivity.',
      ],
      [
        'Control your computer',
        'Move the cursor and perform mouse and keyboard actions.',
      ],
    ],
    cards: [
      [
        'Everyday computing',
        'Browse the web, communicate and work with applications.',
      ],
      ['Gaming', 'Control game actions using facial gestures.'],
    ],
  },
  {
    path: '/ru/',
    features: 'Возможности',
    how: 'Как это работает',
    uses: 'Сценарии использования',
    steps: [
      [
        'Подключите веб-камеру',
        'Используйте обычную встроенную или внешнюю веб-камеру.',
      ],
      [
        'Настройте управление',
        'Выберите удобные лицевые жесты и настройте их чувствительность.',
      ],
      [
        'Управляйте компьютером',
        'Двигайте курсор и выполняйте действия мыши и клавиатуры.',
      ],
    ],
    cards: [
      [
        'Повседневное использование',
        'Интернет, общение и работа с приложениями.',
      ],
      [
        'Компьютерные игры',
        'Управление игровыми действиями с помощью лицевых жестов.',
      ],
    ],
  },
] as const;

for (const copy of translations) {
  test.describe(copy.path, () => {
    test('explains how to get started in three localized steps without JavaScript', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const main = page.getByRole('main');
      const steps = main.getByRole('region', { name: copy.how });
      await expect(steps.getByRole('listitem')).toHaveCount(3);
      await expect(steps.getByRole('heading', { level: 3 })).toHaveText(
        copy.steps.map(([title]) => title),
      );
      for (const [title, description] of copy.steps) {
        const step = steps.getByRole('listitem').filter({
          has: page.getByRole('heading', { name: title, exact: true }),
        });
        await expect(
          step.getByText(description, { exact: true }),
        ).toBeVisible();
      }
    });

    test('presents the two localized use cases after the steps without JavaScript', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const main = page.getByRole('main');
      const features = main.getByRole('heading', {
        name: copy.features,
        level: 2,
      });
      const how = main.getByRole('heading', { name: copy.how, level: 2 });
      const uses = main.getByRole('heading', { name: copy.uses, level: 2 });
      await expect(features.or(how).or(uses)).toHaveText([
        copy.features,
        copy.how,
        copy.uses,
      ]);
      const cards = main
        .getByRole('region', { name: copy.uses })
        .getByRole('listitem');
      await expect(cards).toHaveCount(2);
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
        await expect(card.getByRole('img')).toHaveCount(0);
      }
    });

    test('reflows both sections at the tablet breakpoint and contains enlarged text', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(copy.path);
      await page.evaluate(() => document.fonts.ready);
      const how = page.getByRole('region', { name: copy.how });
      const uses = page.getByRole('region', { name: copy.uses });

      for (const width of [320, 720, 721, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const [section, count] of [
          [how, 3],
          [uses, 2],
        ] as const) {
          const positions = await section
            .getByRole('listitem')
            .evaluateAll((items) =>
              items.map((item) => item.getBoundingClientRect().top),
            );
          expect(new Set(positions).size, `Rows at ${width}px`).toBe(
            width <= 720 ? count : 1,
          );
          expect(positions).toEqual([...positions].sort((a, b) => a - b));
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }

      await page.setViewportSize({ width: 320, height: 900 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });
      for (const section of [how, uses]) {
        expect(
          await section.evaluate((element) => element.scrollWidth),
        ).toBeLessThanOrEqual(
          await section.evaluate((element) => element.clientWidth),
        );
      }
    });

    for (const { width, javaScriptEnabled } of [
      { width: 1440, javaScriptEnabled: false },
      { width: 320, javaScriptEnabled: false },
      { width: 320, javaScriptEnabled: true },
    ]) {
      test.describe(`navigation at ${width}px, JavaScript: ${javaScriptEnabled}`, () => {
        test.use({ javaScriptEnabled, viewport: { width, height: 800 } });

        test('places the focused heading below the navigation after selecting How it works', async ({
          page,
        }) => {
          await page.goto(copy.path);
          const header = page.getByRole('banner');
          const navigation = header.getByRole('navigation').filter({
            has: page.getByRole('link', { name: copy.how, exact: true }),
          });
          const link = header.getByRole('link', {
            name: copy.how,
            exact: true,
          });

          if (width === 320) {
            await expect(link).toBeHidden();
            await header.locator('summary').press('Enter');
          }
          await expect(link).toHaveAttribute('href', '#how');
          await link.press('Enter');

          const heading = page.getByRole('heading', {
            name: copy.how,
            level: 2,
          });
          await expect(page).toHaveURL(copy.path + '#how');
          await expect(heading).toBeFocused();
          await expect(heading).toBeInViewport();
          if (javaScriptEnabled) {
            await expect(link).toBeHidden();
          }
          const overlay =
            width === 320 && !javaScriptEnabled ? navigation : header;
          expect(
            await heading.evaluate(
              (element) => element.getBoundingClientRect().top,
            ),
          ).toBeGreaterThan(
            await overlay.evaluate(
              (element) => element.getBoundingClientRect().bottom,
            ),
          );
        });
      });
    }
  });
}
