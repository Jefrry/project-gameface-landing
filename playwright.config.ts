import { defineConfig } from '@playwright/test';

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4321);
const preview =
  'node ./node_modules/astro/bin/astro.mjs preview --host 127.0.0.1';
const prelaunchURL = `http://127.0.0.1:${port}`;
const indexingCheckURL = `http://127.0.0.1:${port + 1}`;

export default defineConfig({
  testDir: './tests',
  use: {
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
    javaScriptEnabled: false,
  },
  projects: [
    { name: 'prelaunch', use: { baseURL: prelaunchURL } },
    {
      name: 'indexing-check',
      testMatch: 'seo.spec.ts',
      use: { baseURL: indexingCheckURL },
    },
  ],
  webServer: [
    {
      command: `${preview} --port ${port}`,
      url: prelaunchURL,
      timeout: 120_000,
    },
    {
      command: `${preview} --port ${port + 1} --outDir dist-indexing-check`,
      url: indexingCheckURL,
      timeout: 120_000,
    },
  ],
});
