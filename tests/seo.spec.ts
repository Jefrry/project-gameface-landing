import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const origin = 'https://gameface.jefrry.dev';

test('only canonical pages are built and crawl rules match the indexing mode', async ({
  request,
}, { project }) => {
  const indexingCheck = project.name === 'indexing-check';
  const dist = indexingCheck ? 'dist-indexing-check' : 'dist';
  const files = await readdir(dist, { recursive: true });
  expect(
    files
      .filter((file) => file.endsWith('.html'))
      .map((file) => file.replaceAll('\\', '/'))
      .sort(),
  ).toEqual(['index.html', 'ru/index.html']);
  const expectedRobots = indexingCheck
    ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
    : 'User-agent: *\nAllow: /\n';
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toBe(expectedRobots);
  expect(await readFile(join(dist, 'robots.txt'), 'utf8')).toBe(expectedRobots);

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('xml');
  const xml = await sitemap.text();
  expect(await readFile(join(dist, 'sitemap.xml'), 'utf8')).toBe(xml);
  expect(xml).toContain(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  );
  expect(xml.match(/<loc>[^<]+<\/loc>/g)).toEqual([
    `<loc>${origin}/</loc>`,
    `<loc>${origin}/ru/</loc>`,
  ]);
  expect((await request.get('/en/')).status()).toBe(404);
});
const locales = [
  {
    path: '/',
    lang: 'en',
    heading: 'Control your computer hands-free',
    sections: [
      'Make your computer work for you',
      'How it works',
      'Use it your way',
      'FAQ',
      'Ready to get started?',
    ],
    locale: 'en_US',
    alternateLocale: 'ru_RU',
    imageAlt:
      'Project Gameface logo and a diagram of facial gestures controlling a computer',
    title: 'Project Gameface — Hands-Free Computer Control',
    description:
      'Free, open-source software for controlling your mouse and keyboard with head movements and facial gestures using a webcam.',
  },
  {
    path: '/ru/',
    lang: 'ru',
    heading: 'Управляйте компьютером без рук',
    sections: [
      'Возможности',
      'Как это работает',
      'Сценарии использования',
      'FAQ',
      'Готовы попробовать Project Gameface?',
    ],
    locale: 'ru_RU',
    alternateLocale: 'en_US',
    imageAlt:
      'Логотип Project Gameface и схема управления компьютером лицевыми жестами',
    title: 'Project Gameface — управление компьютером без рук',
    description:
      'Бесплатная программа для управления мышью и клавиатурой движениями головы и лицевыми жестами через веб-камеру.',
  },
] as const;

for (const {
  path,
  lang,
  heading,
  sections,
  title,
  description,
  locale,
  alternateLocale,
  imageAlt,
} of locales) {
  test(`${lang} has exact metadata and reciprocal language links`, async ({
    page,
  }, { project }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveTitle(title);
    const head = page.locator('head');
    const robots = head.locator('meta[name="robots"]');
    if (project.name === 'indexing-check') {
      await expect(robots).toHaveCount(0);
    } else {
      await expect(robots).toHaveAttribute('content', 'noindex');
    }
    expect(response?.headers()['x-robots-tag']).toBeUndefined();
    await expect(head.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      description,
    );
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      origin + path,
    );
    for (const [name, value] of [
      ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
      ['yandex-verification', process.env.YANDEX_SITE_VERIFICATION],
    ]) {
      const tag = head.locator(`meta[name="${name}"]`);
      if (value) {
        await expect(tag).toHaveAttribute('content', value);
      } else {
        await expect(tag).toHaveCount(0);
      }
    }
    const alternates = head.locator('link[rel="alternate"][hreflang]');
    await expect(alternates).toHaveCount(3);
    for (const [language, alternatePath] of [
      ['en', '/'],
      ['ru', '/ru/'],
      ['x-default', '/'],
    ]) {
      await expect(
        alternates.and(head.locator(`[hreflang="${language}"]`)),
      ).toHaveAttribute('href', origin + alternatePath);
    }
  });

  test(`${lang} exposes the complete static page in both builds`, async ({
    page,
  }, { project }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const file = path === '/' ? 'index.html' : 'ru/index.html';
    const prelaunch = await readFile(join('dist', file), 'utf8');
    const indexingCheck = await readFile(
      join('dist-indexing-check', file),
      'utf8',
    );
    expect(await response?.text()).toBe(
      project.name === 'indexing-check' ? indexingCheck : prelaunch,
    );
    expect(indexingCheck).toBe(
      prelaunch.replace('<meta name="robots" content="noindex">', ''),
    );

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(sections);
    await expect(main.getByRole('heading', { level: 3 })).toHaveCount(11);
    const faq = main.getByRole('region', { name: 'FAQ' });
    const questions = faq.locator('summary');
    await expect(questions).toHaveCount(7);
    for (const question of await questions.all()) {
      await question.click();
      const answer = question.locator('..').locator('p');
      await expect(answer).toBeVisible();
      await expect(answer).toHaveText(/\S/);
      await question.click();
    }
    for (const target of new Set(
      await page
        .locator('a[href^="#"]')
        .evaluateAll((links) =>
          links.map((link) => link.getAttribute('href')!),
        ),
    )) {
      await expect(page.locator(target)).toHaveCount(1);
    }
  });

  test(`${lang} has localized link previews and factual application data`, async ({
    page,
    request,
  }) => {
    await page.goto(path);
    const imagePath = '/assets/social-card.png';
    const imageUrl = origin + imagePath;
    const openGraph = {
      type: 'website',
      title,
      description,
      url: origin + path,
      locale,
      'locale:alternate': alternateLocale,
      image: imageUrl,
      'image:type': 'image/png',
      'image:width': '1200',
      'image:height': '630',
      'image:alt': imageAlt,
    };
    const twitter = {
      card: 'summary_large_image',
      title,
      description,
      image: imageUrl,
      'image:alt': imageAlt,
    };
    for (const [name, content] of Object.entries(openGraph)) {
      await expect(
        page.locator(`head meta[property="og:${name}"]`),
      ).toHaveAttribute('content', content);
    }
    for (const [name, content] of Object.entries(twitter)) {
      await expect(
        page.locator(`head meta[name="twitter:${name}"]`),
      ).toHaveAttribute('content', content);
    }

    const image = await request.get(imagePath);
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toBe('image/png');
    const png = await image.body();
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);

    const json = await page
      .locator('head script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(json!)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Project Gameface',
      description,
      url: origin + path,
      inLanguage: lang,
      operatingSystem: 'Windows',
      applicationCategory: 'UtilitiesApplication',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0 },
      sameAs: 'https://github.com/Jefrry/project-gameface',
    });
  });
}
