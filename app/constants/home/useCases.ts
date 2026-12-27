import type { Language } from '~/types/language/language';

export const USE_CASES = ['everyday', 'gaming'] as const;

export const USE_CASE_ICONS = {
  everyday: '/assets/use-cases/monitor.svg',
  gaming: '/assets/use-cases/gamepad.svg',
} satisfies Record<(typeof USE_CASES)[number], string>;

interface UseCasesTranslation {
  title: string;
  cards: Record<
    (typeof USE_CASES)[number],
    { title: string; description: string }
  >;
}

export const USE_CASE_TRANSLATIONS: Record<Language, UseCasesTranslation> = {
  en: {
    title: 'Use it your way',
    cards: {
      everyday: {
        title: 'Everyday computing',
        description: 'Browse the web, communicate and work with applications.',
      },
      gaming: {
        title: 'Gaming',
        description: 'Control game actions using facial gestures.',
      },
    },
  },
  ru: {
    title: 'Сценарии использования',
    cards: {
      everyday: {
        title: 'Повседневное использование',
        description: 'Интернет, общение и работа с приложениями.',
      },
      gaming: {
        title: 'Компьютерные игры',
        description: 'Управление игровыми действиями с помощью лицевых жестов.',
      },
    },
  },
};
