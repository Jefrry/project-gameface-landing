import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { SITE_URL } from './app/constants/common/site';

export default defineConfig({
  srcDir: './app',
  output: 'static',
  site: SITE_URL,
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
