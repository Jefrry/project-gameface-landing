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
    sections: ['Features', 'How it works', 'FAQ'],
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
    sections: ['Возможности', 'Как это работает', 'FAQ'],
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
          .getByRole('link', { name: copy.download }),
      ).toBeVisible();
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
      const main = page.getByRole('main');
      await expect(main).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(
        main.getByRole('region', { name: copy.heading }).getByRole('link', {
          name: copy.download,
        }),
      ).toBeFocused();
    });

    test('fits mobile, tablet and desktop widths with the approved diagram spacing', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await page.evaluate(() => document.fonts.ready);
      const diagram = page.getByRole('figure');
      const cases = [
        { width: 320, padding: '14px 8px' },
        { width: 390, padding: '14px 8px' },
        { width: 460, padding: '14px 8px' },
        { width: 461, padding: '20px 14px' },
        { width: 720, padding: '20px 14px' },
        { width: 721, padding: '14px 20px' },
        { width: 768, padding: '14px 20px' },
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

    test('keeps the brand and navigation readable with 200% text', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await page.evaluate(async () => {
        document.documentElement.style.fontSize = '200%';
        await document.fonts.ready;
      });

      for (const width of [320, 390, 720, 721, 768, 960, 961, 1440]) {
        await page.setViewportSize({ width, height: 640 });
        const banner = page.getByRole('banner');
        const brand = banner.getByRole('link', { name: 'Project Gameface' });
        const brandText = brand.getByText('Project Gameface');
        const brandBox = (await brand.boundingBox())!;
        const textBox = (await brandText.boundingBox())!;
        expect(
          textBox.x + textBox.width,
          `Brand at ${width}px`,
        ).toBeLessThanOrEqual(brandBox.x + brandBox.width);
        const brandWordLines = await brandText.evaluate((label) => {
          const text = label.firstChild!;
          const range = document.createRange();
          range.setStart(text, 'Project '.length);
          range.setEnd(text, 'Project Gameface'.length);
          return range.getClientRects().length;
        });
        expect(brandWordLines, `Gameface at ${width}px`).toBe(1);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `Page at ${width}px`,
        ).toBeLessThanOrEqual(width);
      }

      await page.setViewportSize({ width: 320, height: 640 });
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: copy.skip });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Enter');
      await expect(page.getByRole('main')).toBeFocused();
    });

    test.describe('axe', () => {
      test.use({ javaScriptEnabled: true });

      for (const width of [320, 1440]) {
        test(`passes automated accessibility checks at ${width}px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(copy.path);
          const axe = () =>
            new AxeBuilder({ page }).withTags([
              'wcag2a',
              'wcag2aa',
              'wcag21a',
              'wcag21aa',
              'wcag22aa',
            ]);
          expect((await axe().analyze()).violations).toEqual([]);

          await page
            .getByRole('region', { name: 'FAQ' })
            .locator('summary')
            .first()
            .click();
          if (width === 320) {
            await page.getByRole('banner').locator('summary').click();
            await expect(
              page.getByRole('banner').getByRole('link', { name: 'FAQ' }),
            ).toBeVisible();
          }
          expect((await axe().analyze()).violations).toEqual([]);
        });
      }
    });

    test.describe('keyboard navigation', () => {
      test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

      for (const width of [320, 1440]) {
        test(`can traverse the page in both directions at ${width}px`, async ({
          page,
        }) => {
          await page.setViewportSize({
            width,
            height: width === 320 ? 256 : 900,
          });
          await page.goto(copy.path);
          const banner = page.getByRole('banner');
          const brand = banner.getByRole('link', { name: 'Project Gameface' });
          const sections = copy.sections.map((name) =>
            banner.getByRole('link', { name, exact: true }),
          );
          const faqLink = sections[2];
          const languages = [copy.current, copy.alternate]
            .sort()
            .map((name) => banner.getByRole('link', { name }));
          const skip = page.getByRole('link', { name: copy.skip });
          const main = page.getByRole('main');
          const github = main.getByRole('link', { name: copy.github });
          const questions = main
            .getByRole('region', { name: 'FAQ' })
            .locator('summary');
          const footer = page.getByRole('contentinfo');
          const menu = banner.locator('summary');
          const headerStops =
            width === 320
              ? [brand, ...languages, menu]
              : [brand, ...sections, ...languages];
          const downloads = main.getByRole('link', { name: copy.download });
          const contentStops = [
            downloads.first(),
            github,
            ...(await questions.all()),
            downloads.last(),
            footer.getByRole('link', { name: 'GitHub' }),
            footer.getByRole('link', { name: 'Apache 2.0' }),
          ];

          for (const stop of [skip, ...headerStops]) {
            await page.keyboard.press('Tab');
            await expect(stop).toBeFocused();
          }
          if (width === 320) {
            await expect(faqLink).toBeHidden();
            await page.keyboard.press('Space');
            for (const link of sections) {
              await page.keyboard.press('Tab');
              await expect(link).toBeFocused();
            }
            await page.keyboard.press('Shift+Tab');
            await expect(sections[1]).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(menu).toBeFocused();
            await expect(faqLink).toBeHidden();
          }
          for (const stop of contentStops) {
            await page.keyboard.press('Tab');
            await expect(stop).toBeFocused();
            await expect(stop).toHaveCSS('outline-style', 'solid');
            const box = (await stop.boundingBox())!;
            const headerBox = (await banner.boundingBox())!;
            expect(box.y).toBeGreaterThan(headerBox.y + headerBox.height);
            await expect(stop).toBeInViewport();
          }
          for (const stop of [skip, ...headerStops, ...contentStops]
            .slice(0, -1)
            .reverse()) {
            await page.keyboard.press('Shift+Tab');
            await expect(stop).toBeFocused();
            await expect(stop).toBeInViewport();
          }

          await page.keyboard.press('Enter');
          await expect(main).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(downloads.first()).toBeFocused();

          if (width === 320) {
            await menu.press('Enter');
            await faqLink.press('Enter');
            await expect(faqLink).toBeHidden();
            const heading = main.getByRole('heading', { name: 'FAQ' });
            await expect(heading).toBeFocused();
            const headerBox = (await banner.boundingBox())!;
            expect((await heading.boundingBox())!.y).toBeGreaterThan(
              headerBox.y + headerBox.height,
            );
          }
        });
      }
    });
  });
}

test('does not expose a duplicate English route', async ({ request }) => {
  expect((await request.get('/en/', { maxRedirects: 0 })).status()).toBe(404);
});
