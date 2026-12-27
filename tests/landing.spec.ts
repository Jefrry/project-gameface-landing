import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const locales = [
  {
    path: '/',
    lang: 'en',
    heading: 'Control your computer hands-free',
    description:
      'Project Gameface is a free, open-source accessibility tool that lets you control your computer with head movements and facial gestures using a regular webcam.',
    diagram:
      'Project Gameface recognizes facial gestures to control the computer.',
    labels: ['Facial gestures', 'Computer control'],
    download: 'Download for Windows',
    github: 'View on GitHub',
    skip: 'Skip to content',
    current: 'EN — English',
    alternate: 'RU — Русский',
    alternatePath: '/ru/',
  },
  {
    path: '/ru/',
    lang: 'ru',
    heading: 'Управляйте компьютером без рук',
    description:
      'Project Gameface — бесплатное приложение с открытым исходным кодом, которое позволяет управлять компьютером движениями головы и лицевыми жестами с помощью обычной веб-камеры.',
    diagram:
      'Project Gameface распознаёт лицевые жесты для управления компьютером.',
    labels: ['Лицевые жесты', 'Управление компьютером'],
    download: 'Скачать для Windows',
    github: 'Открыть на GitHub',
    skip: 'Перейти к содержимому',
    current: 'RU — Русский',
    alternate: 'EN — English',
    alternatePath: '/',
  },
] as const;

for (const copy of locales) {
  test.describe(copy.lang, () => {
    // The URL wins even when the browser prefers the other language.
    test.use({ locale: copy.lang === 'en' ? 'ru-RU' : 'en-US' });

    test('serves the localized first screen without JavaScript', async ({
      page,
    }) => {
      const response = await page.goto(copy.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(copy.path);
      await expect(page.locator('html')).toHaveAttribute('lang', copy.lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex',
      );
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(
        copy.heading,
      );
      await expect(
        main.getByText(copy.description, { exact: true }),
      ).toBeVisible();
      const diagram = main.getByRole('figure', { name: copy.diagram });
      await expect(diagram).toBeVisible();
      for (const label of copy.labels) {
        await expect(diagram.getByText(label, { exact: true })).toBeVisible();
      }

      await expect(
        main
          .getByRole('region', { name: copy.heading })
          .getByRole('button', { name: copy.download }),
      ).toBeDisabled();
      await expect(
        main.getByRole('link', { name: copy.github }),
      ).toHaveAttribute('href', 'https://github.com/Jefrry/project-gameface');
      await expect(
        page.getByRole('banner').getByRole('link', { name: /GitHub/i }),
      ).toHaveCount(0);
    });

    test('switches language with links and retains the selected language on reload', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const current = page.getByRole('link', { name: copy.current });
      await expect(current).toHaveAttribute('aria-current', 'page');
      await expect(current).toHaveCSS('background-color', 'rgb(210, 227, 252)');
      await page.getByRole('link', { name: copy.alternate }).click();
      await expect(page).toHaveURL(copy.alternatePath);
      await page.reload();
      await expect(
        page.getByRole('link', { name: copy.alternate }),
      ).toHaveAttribute('aria-current', 'page');
    });

    test('can skip directly to main content with the keyboard', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: copy.skip });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('main')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: copy.github })).toBeFocused();
    });

    test('fits mobile, tablet and desktop widths with the approved diagram spacing', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await page.evaluate(() => document.fonts.ready);
      const diagram = page.getByRole('figure');
      const cases = [
        { width: 320, padding: '14px 8px' },
        { width: 460, padding: '14px 8px' },
        { width: 461, padding: '20px 14px' },
        { width: 720, padding: '20px 14px' },
        { width: 721, padding: '14px 20px' },
        { width: 960, padding: '14px 20px' },
        { width: 961, padding: '12px 20px' },
        { width: 1440, padding: '12px 20px' },
      ];

      for (const { width, padding } of cases) {
        await page.setViewportSize({ width, height: 900 });
        await expect(diagram).toHaveCSS('padding', padding);
        const documentWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        expect(
          documentWidth,
          `Document width at ${width}px`,
        ).toBeLessThanOrEqual(width);
      }
    });

    test.describe('axe', () => {
      test.use({ javaScriptEnabled: true });

      for (const width of [320, 1440]) {
        test(`passes automated accessibility checks at ${width}px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(copy.path);
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations).toEqual([]);
        });
      }
    });
  });
}

test('does not expose a duplicate English route', async ({ request }) => {
  expect((await request.get('/en/', { maxRedirects: 0 })).status()).toBe(404);
});
