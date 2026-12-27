import type { Language } from '~/types/language/language';

export const HOW_ID = 'how';

interface Step {
  title: string;
  description: string;
}

interface HowItWorksTranslation {
  title: string;
  steps: [Step, Step, Step];
}

export const HOW_IT_WORKS_TRANSLATIONS: Record<
  Language,
  HowItWorksTranslation
> = {
  en: {
    title: 'How it works',
    steps: [
      {
        title: 'Connect a webcam',
        description: 'Use a regular built-in or external webcam.',
      },
      {
        title: 'Customize your controls',
        description:
          'Choose comfortable facial gestures and adjust their sensitivity.',
      },
      {
        title: 'Control your computer',
        description: 'Move the cursor and perform mouse and keyboard actions.',
      },
    ],
  },
  ru: {
    title: 'Как это работает',
    steps: [
      {
        title: 'Подключите веб-камеру',
        description: 'Используйте обычную встроенную или внешнюю веб-камеру.',
      },
      {
        title: 'Настройте управление',
        description:
          'Выберите удобные лицевые жесты и настройте их чувствительность.',
      },
      {
        title: 'Управляйте компьютером',
        description: 'Двигайте курсор и выполняйте действия мыши и клавиатуры.',
      },
    ],
  },
};
