import type { NAVIGATION_SECTIONS } from '~/constants/common/navigation';
import { HOW_IT_WORKS_TRANSLATIONS } from '~/constants/home/howItWorks';
import type { Language } from '~/types/language/language';

interface Translation {
  title: string;
  description: string;
  skipLink: string;
  languageNavigation: string;
  sectionNavigation: string;
  menu: string;
  sections: Record<(typeof NAVIGATION_SECTIONS)[number], string>;
  download: string;
  downloadUnavailable: string;
  github: string;
  footerAttribution: string;
  diagram: {
    gestures: string;
    control: string;
    description: string;
  };
}

export const TRANSLATIONS: Record<Language, Translation> = {
  en: {
    title: 'Control your computer hands-free',
    description:
      'Project Gameface is a free, open-source accessibility tool that lets you control your computer with head movements and facial gestures using a regular webcam.',
    skipLink: 'Skip to content',
    languageNavigation: 'Language',
    sectionNavigation: 'Main navigation',
    menu: 'Menu',
    sections: {
      features: 'Features',
      how: HOW_IT_WORKS_TRANSLATIONS.en.title,
      faq: 'FAQ',
    },
    download: 'Download for Windows',
    downloadUnavailable: 'The download is not available yet.',
    github: 'View on GitHub',
    footerAttribution: 'Based on the original project by Google',
    diagram: {
      gestures: 'Facial gestures',
      control: 'Computer control',
      description:
        'Project Gameface recognizes facial gestures to control the computer.',
    },
  },
  ru: {
    title: 'Управляйте компьютером без рук',
    description:
      'Project Gameface — бесплатное приложение с открытым исходным кодом, которое позволяет управлять компьютером движениями головы и лицевыми жестами с помощью обычной веб-камеры.',
    skipLink: 'Перейти к содержимому',
    languageNavigation: 'Язык',
    sectionNavigation: 'Основная навигация',
    menu: 'Меню',
    sections: {
      features: 'Возможности',
      how: HOW_IT_WORKS_TRANSLATIONS.ru.title,
      faq: 'FAQ',
    },
    download: 'Скачать для Windows',
    downloadUnavailable: 'Скачивание пока недоступно.',
    github: 'Открыть на GitHub',
    footerAttribution: 'Основано на оригинальном проекте Google',
    diagram: {
      gestures: 'Лицевые жесты',
      control: 'Управление компьютером',
      description:
        'Project Gameface распознаёт лицевые жесты для управления компьютером.',
    },
  },
};
