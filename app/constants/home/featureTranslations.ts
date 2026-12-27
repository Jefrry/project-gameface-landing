import type { FEATURES } from '~/constants/home/features';
import type { Language } from '~/types/language/language';

interface FeatureTranslation {
  title: string;
  cards: Record<
    (typeof FEATURES)[number],
    { title: string; description: string }
  >;
}

export const FEATURE_TRANSLATIONS: Record<Language, FeatureTranslation> = {
  en: {
    title: 'Make your computer work for you',
    cards: {
      cursor: {
        title: 'Cursor control',
        description: 'Move the mouse cursor with head movements.',
      },
      mouse: {
        title: 'Mouse actions',
        description: 'Assign facial gestures to mouse actions.',
      },
      keyboard: {
        title: 'Keyboard actions',
        description: 'Press keys using facial gestures.',
      },
      sliders: {
        title: 'Flexible settings',
        description: 'Adjust gesture sensitivity, cursor speed and smoothing.',
      },
      layers: {
        title: 'Control profiles',
        description:
          'Create different configurations for everyday use and gaming.',
      },
      shield: {
        title: 'Local processing',
        description: 'Facial gestures are recognized on your computer.',
      },
    },
  },
  ru: {
    title: 'Возможности',
    cards: {
      cursor: {
        title: 'Управление курсором',
        description: 'Перемещайте курсор движениями головы.',
      },
      mouse: {
        title: 'Управление мышью',
        description: 'Назначайте лицевые жесты на действия мыши.',
      },
      keyboard: {
        title: 'Управление клавиатурой',
        description: 'Выполняйте нажатия клавиш с помощью лицевых жестов.',
      },
      sliders: {
        title: 'Гибкая настройка',
        description:
          'Настраивайте чувствительность жестов, скорость и плавность курсора.',
      },
      layers: {
        title: 'Профили управления',
        description: 'Создавайте разные конфигурации для работы и игр.',
      },
      shield: {
        title: 'Локальная обработка',
        description:
          'Распознавание лицевых жестов происходит на вашем компьютере.',
      },
    },
  },
};
