import type { Language } from '~/types/language/language';

export const FAQ_ID = 'faq';

interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: Record<Language, readonly FaqItem[]> = {
  en: [
    {
      question: 'What is Project Gameface?',
      answer:
        'A free, open-source accessibility tool that maps head movements and facial gestures to mouse and keyboard actions.',
    },
    {
      question: 'Is Project Gameface free?',
      answer: 'Yes. The source code is available under the Apache 2.0 license.',
    },
    {
      question: 'Do I need a special camera?',
      answer:
        'No dedicated tracking device is required. Project Gameface uses a regular webcam.',
    },
    {
      question: 'Can I use Project Gameface for gaming?',
      answer:
        'Yes, you can assign gestures to mouse and keyboard actions in games. Compatibility and the experience depend on the specific game and configuration.',
    },
    {
      question: 'Is my camera image sent over the internet?',
      answer:
        'Facial gesture recognition runs locally using a model bundled with the desktop application.',
    },
    {
      question: 'Can I customize the controls?',
      answer:
        'Yes. You can choose gestures, adjust their trigger thresholds, change cursor sensitivity and save different control profiles.',
    },
    {
      question: 'Which operating systems are supported?',
      answer:
        'The project currently documents a Windows application. Exact minimum hardware and Windows version requirements have not been established.',
    },
  ],
  ru: [
    {
      question: 'Что такое Project Gameface?',
      answer:
        'Бесплатный инструмент доступности с открытым исходным кодом для управления мышью и клавиатурой движениями головы и лицевыми жестами.',
    },
    {
      question: 'Бесплатно ли приложение?',
      answer: 'Да. Исходный код доступен под лицензией Apache 2.0.',
    },
    {
      question: 'Нужна ли специальная камера?',
      answer:
        'Специализированный трекер не нужен. Приложение использует обычную веб-камеру.',
    },
    {
      question: 'Можно ли использовать Project Gameface в играх?',
      answer:
        'Да, лицевые жесты можно назначать на действия мыши и клавиатуры в играх. Возможности управления зависят от игры и конфигурации.',
    },
    {
      question: 'Передаётся ли изображение с камеры в интернет?',
      answer:
        'Распознавание лицевых жестов выполняется локально с помощью модели, входящей в состав приложения.',
    },
    {
      question: 'Можно ли настроить управление индивидуально?',
      answer:
        'Да. Можно выбирать жесты, настраивать пороги срабатывания, скорость и плавность курсора и сохранять профили управления.',
    },
    {
      question: 'Какие операционные системы поддерживаются?',
      answer:
        'В текущей документации проекта заявлена поддержка Windows. Точные минимальные характеристики оборудования и версия Windows пока не определены.',
    },
  ],
};
