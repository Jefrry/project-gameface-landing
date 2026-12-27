import type { Language } from '~/types/language/language';

export const SOCIAL_CARD = {
  path: '/assets/social-card.png',
  width: 1200,
  height: 630,
};

export const HOME_SEO = {
  en: {
    locale: 'en_US',
    title: 'Project Gameface — Hands-Free Computer Control',
    description:
      'Free, open-source software for controlling your mouse and keyboard with head movements and facial gestures using a webcam.',
    imageAlt:
      'Project Gameface logo and a diagram of facial gestures controlling a computer',
  },
  ru: {
    locale: 'ru_RU',
    title: 'Project Gameface — управление компьютером без рук',
    description:
      'Бесплатная программа для управления мышью и клавиатурой движениями головы и лицевыми жестами через веб-камеру.',
    imageAlt:
      'Логотип Project Gameface и схема управления компьютером лицевыми жестами',
  },
} satisfies Record<
  Language,
  { locale: string; title: string; description: string; imageAlt: string }
>;
