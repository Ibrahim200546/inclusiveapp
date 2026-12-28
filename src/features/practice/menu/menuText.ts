export type MenuLocale = 'kk' | 'ru';

const russianTasks = (count: number) => {
  const tens = count % 100, ones = count % 10;
  if (tens < 11 || tens > 14) {
    if (ones === 1) return `${count} задание`;
    if (ones >= 2 && ones <= 4) return `${count} задания`;
  }
  return `${count} заданий`;
};

export const menuText = {
  kk: {
    title: 'Сиқырлы дыбыстар әлемі',
    grade: 'Сынып', modules: 'Бөлімдер', alphabet: 'Әліппе',
    search: 'Тапсырманы табу', found: 'Табылғаны', nothing: 'Ештеңе табылмады. Басқа сөз жазып көріңіз.', second: '2-нұсқа',
    language: 'Тіл',
    tasks: (count: number) => `${count} тапсырма`,
    about: {
      listening: 'Дыбыстарды тыңда, таны және ажырат.',
      phonetics: 'Дыбыстарды анық айтып үйрен.',
      speech: 'Сөздер мен сөйлемдерді дауыстап айт.',
      breathing: 'Дұрыс тыныс алып үйрен.',
      sentence: 'Сөздерден сөйлем құра.',
      comprehension: 'Оқы, тыңда және сұраққа жауап бер.',
      math: 'Сана, салыстыр және есепте.',
      spatial: 'Оң мен солды, жоғары мен төменді ажырат.',
      alphabet: 'Әріпті таңда да, дыбысын тыңда.',
    },
    settings: 'Баптаулар',
    theme: 'Тақырып',
    darkTheme: 'Қараңғы тақырып',
    accessibility: 'Арнайы мүмкіндіктер',
    options: {
      largeText: { label: 'Ірі мәтін', hint: 'Әріптер мен батырмалар үлкенірек' },
      highContrast: { label: 'Жоғары контраст', hint: 'Мәтін мен шекаралар анығырақ' },
      calmMotion: { label: 'Анимациясыз', hint: 'Экранда ештеңе қозғалмайды' },
    },
  },
  ru: {
    title: 'Волшебный мир звуков',
    grade: 'Класс', modules: 'Разделы', alphabet: 'Азбука',
    search: 'Найти задание', found: 'Найдено', nothing: 'Ничего не нашлось. Попробуйте другое слово.', second: 'вариант 2',
    language: 'Язык',
    tasks: russianTasks,
    about: {
      listening: 'Слушай звуки, узнавай и различай их.',
      phonetics: 'Учись чётко произносить звуки.',
      speech: 'Говори слова и предложения вслух.',
      breathing: 'Учись правильно дышать.',
      sentence: 'Составляй предложения из слов.',
      comprehension: 'Читай, слушай и отвечай на вопросы.',
      math: 'Считай, сравнивай и решай.',
      spatial: 'Различай право и лево, верх и низ.',
      alphabet: 'Выбери букву и послушай её звук.',
    },
    settings: 'Настройки',
    theme: 'Тема',
    darkTheme: 'Тёмная тема',
    accessibility: 'Специальные возможности',
    options: {
      largeText: { label: 'Крупный текст', hint: 'Буквы и кнопки крупнее' },
      highContrast: { label: 'Высокий контраст', hint: 'Чётче текст и границы' },
      calmMotion: { label: 'Без анимации', hint: 'Ничего не движется на экране' },
    },
  },
} as const;
