import type { Language } from '~/types/language/language';

export const LANGUAGES = {
  en: { path: '/', name: 'English' },
  ru: { path: '/ru/', name: 'Русский' },
} satisfies Record<Language, { path: string; name: string }>;
