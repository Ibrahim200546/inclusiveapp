import type { Locale } from '../learning/content';

export const breathPresets = ['ТА', 'МА', 'ПА', 'КО', 'БА', 'КА', 'НА', 'ЗА', 'ЛА', 'РА'] as const;
export const breathLevels = 6;
export const breathRows = [3, breathLevels] as const;

/** One to three letters, Kazakh ones included; anything else gives an empty string. */
export function normalizeSyllable(value: string) {
  const syllable = value.trim().toUpperCase();
  return /^[А-ЯЁӘІҢҒҮҰҚӨҺA-Z]{1,3}$/.test(syllable) ? syllable : '';
}

const kk = {
  title: 'Бір тыныспен оқу', settings: 'Баптау', choose: 'Буынды таңдау',
  nextSyllable: 'Келесі буын', random: 'Кездейсоқ', own: 'Өз буыныңыз', apply: 'Қолдану',
  hint: 'Ыңғайлы тыныс алыңыз. Қиналмай оқыңыз; қажет болса тоқтаңыз.', tip: 'Микрофон қажет емес.',
  note: 'Жолдарды қарау — айтылым бағасы емес. Педагог белгісі бөлек сақталады. Әдістемелік қабылдау қажет.',
  rows: 'Жол саны', rowCount: (count: number) => `${count} жол`, back: 'Артқа', start: 'Бастау', next: 'Келесі', repeat: 'Қайта қарау',
  review: 'Педагог: тыңдап тексердім', reviewed: '✓ Педагог белгісі бар',
  saved: 'Осы құрылғыда сақталды.', unsaved: 'Сақталмады: сақтау қолжетімсіз.',
  empty: 'Буын енгізіңіз (1–3 әріп).', pyramid: 'Буындар пирамидасы', row: 'Жол', read: 'Оқылған жол',
};
const ru: typeof kk = {
  title: 'Чтение на одном выдохе', settings: 'Настройка', choose: 'Выбор слога',
  nextSyllable: 'Следующий слог', random: 'Случайный', own: 'Свой слог', apply: 'Применить',
  hint: 'Вдохните спокойно. Читайте без усилия; при необходимости остановитесь.', tip: 'Микрофон не требуется.',
  note: 'Просмотр строк не оценивает произношение. Отметка педагога сохраняется отдельно. Требуется методическая приёмка.',
  rows: 'Количество строк', rowCount: count => count === 3 ? '3 строки' : `${count} строк`, back: 'Назад', start: 'Начать', next: 'Дальше', repeat: 'Посмотреть снова',
  review: 'Педагог: прослушал и проверил', reviewed: '✓ Отметка педагога сохранена',
  saved: 'Сохранено на этом устройстве.', unsaved: 'Не сохранено: хранилище недоступно.',
  empty: 'Введите слог (1–3 буквы).', pyramid: 'Пирамида слогов', row: 'Строка', read: 'Прочитанная строка',
};
export const breathCopy: Record<Locale, typeof kk> = { kk, ru };
