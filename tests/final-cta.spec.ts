import { expect, test } from '@playwright/test';

const downloadURL =
  'https://github.com/Jefrry/project-gameface/releases/latest/download/project-gameface-windows-x64.zip';

const locales = [
  {
    path: '/',
    title: 'Ready to get started?',
    download: 'Download for Windows',
    attribution: 'Based on the original project by Google',
  },
  {
    path: '/ru/',
    title: 'Готовы попробовать Project Gameface?',
    download: 'Скачать для Windows',
    attribution: 'Основано на оригинальном проекте Google',
  },
] as const;

for (const copy of locales) {
  test.describe(copy.path, () => {
    test('links both download controls to the latest Windows archive', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const downloads = page.getByRole('link', {
        name: copy.download,
        exact: true,
      });
      await expect(downloads).toHaveCount(2);
      for (const download of await downloads.all()) {
        await expect(download).toBeVisible();
        await expect(download).toBeEnabled();
        await expect(download).toHaveAttribute('href', downloadURL);
      }
    });

    test('shows only the repository, license and attribution in the static footer', async ({
      page,
    }) => {
      await page.goto(copy.path);
      await expect(
        page.getByRole('region', { name: copy.title }).getByRole('link', {
          name: copy.download,
        }),
      ).toBeVisible();
      const footer = page.getByRole('contentinfo');
      await expect(footer.and(page.locator('main + footer'))).toBeVisible();
      await expect(footer.getByRole('link')).toHaveText([
        'GitHub',
        'Apache 2.0',
      ]);
      await expect(
        footer.getByRole('link', { name: 'GitHub' }),
      ).toHaveAttribute('href', 'https://github.com/Jefrry/project-gameface');
      await expect(
        footer.getByRole('link', { name: 'Apache 2.0' }),
      ).toHaveAttribute(
        'href',
        'https://github.com/Jefrry/project-gameface/blob/main/LICENSE',
      );
      await expect(footer).toHaveText(`GitHub Apache 2.0 ${copy.attribution}`);
      await expect(footer.locator('img, svg')).toHaveCount(0);
      await expect(
        page.getByRole('heading', {
          name: /^(System Requirements|Системные требования)$/i,
        }),
      ).toHaveCount(0);
    });

    test('keeps the download and footer links usable on mobile and desktop', async ({
      page,
    }) => {
      await page.goto(copy.path);
      const download = page
        .getByRole('region', { name: copy.title })
        .getByRole('link', { name: copy.download });
      const links = page.getByRole('contentinfo').getByRole('link');

      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await download.focus();
        await page.keyboard.press('Tab');
        await expect(links.first()).toBeFocused();
        await page.keyboard.press('Shift+Tab');

        for (const control of [download, ...(await links.all())]) {
          await expect(control).toBeFocused();
          await expect(control).toBeInViewport({ ratio: 1 });
          await expect(control).toHaveCSS('outline-style', 'solid');
          await expect(control).toHaveCSS('outline-width', '3px');
          const size = await control.evaluate((element) => {
            const { width, height } = element.getBoundingClientRect();
            return { width, height };
          });
          expect(size.width).toBeGreaterThanOrEqual(44);
          expect(size.height).toBeGreaterThanOrEqual(44);
          await page.keyboard.press('Tab');
        }

        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    });

    test('ends main content with the Windows download', async ({ page }) => {
      await page.goto(copy.path);
      const cta = page.getByRole('region', { name: copy.title });
      await expect(cta.and(page.locator('main > :last-child'))).toBeVisible();
      await expect(cta.getByRole('heading', { level: 2 })).toHaveText(
        copy.title,
      );
      await expect(
        cta.getByRole('link', { name: copy.download, exact: true }),
      ).toBeVisible();
    });
  });
}
