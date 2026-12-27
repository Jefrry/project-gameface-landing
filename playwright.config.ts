import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
    javaScriptEnabled: false,
  },
  webServer: {
    command:
      'node ./node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4321',
    url: baseURL,
    timeout: 120_000,
  },
});
