import type { TrainState } from './store';

export const trainCopy = {
  kk: { title: 'Пойыз', intro: 'Дауысты дыбысты айт, сонда пойыз жүреді.', letters: 'Әріпті таңда', begin: 'Бастау', choose: 'Басқа әріптер', select: 'дыбысын таңдау',
    stop: 'Тоқтату', retry: 'Қайталау', back: 'Артқа', mode: 'Дыбыс ұзақтығы', short: 'Қысқа дыбыс', long: 'Ұзақ дыбыс', about: 'Дыбыс қалай тексеріледі?',
    note: 'Таңдалған дыбыс құрылғыда тексеріледі. Модель қателесуі мүмкін; анық әрі тыныш жерде айтыңыз. Дауыс файлға жазылмайды және жіберілмейді.',
    pick: 'Әріпті бас та, дыбысын тыңда.', speak: 'Тыныш жерде анық айт.',
    sample: 'Дыбысты тыңда, содан кейін «Бастау» батырмасын бас.', sampleError: 'Дыбыс ойнатылмады. Әріпті қайта бас.',
    loading: 'Дыбысты тану дайындалуда…', requesting: 'Микрофонға рұқсат күтілуде…', checking: 'Дыбыс тексерілуде. Микрофон өшірілді…',
    stopped: 'Тоқтатылды. Қайта бастауға болады.', signal: 'Тыңдап тұрмын…', score: 'Танудың бағасы',
    failed: 'Таңдалған дыбыс анық расталмады немесе тым қысқа.',
    model: 'Модель дайын емес. Қайталап көр.', denied: 'Микрофонға рұқсат берілмеді. Рұқсат беріп, қайтала.',
    timeout: 'Уақыт аяқталды. Қайталап көр.', microphone: 'Микрофон қолжетімсіз немесе ажыратылды. Қайта қосып көр.',
    progress: 'Пойыздың жолы',
  },
  ru: { title: 'Поезд', intro: 'Произнеси гласный звук, и поезд поедет.', letters: 'Выбери букву', begin: 'Начать', choose: 'Другие буквы', select: 'Выбрать звук',
    stop: 'Остановить', retry: 'Повторить', back: 'Назад', mode: 'Длительность звука', short: 'Короткий звук', long: 'Длинный звук', about: 'Как проверяется звук?',
    note: 'Выбранный звук проверяется на устройстве. Модель может ошибаться; говорите отчётливо в тихом месте. Голос не сохраняется в файл и не отправляется.',
    pick: 'Нажми на букву и послушай звук.', speak: 'Говори чётко, в тихом месте.',
    sample: 'Послушай звук, затем нажми «Начать».', sampleError: 'Звук не проигрался. Нажми на букву ещё раз.',
    loading: 'Подготовка распознавания…', requesting: 'Ожидаем разрешение микрофона…', checking: 'Проверяем звук. Микрофон уже выключен…',
    stopped: 'Остановлено. Можно начать снова.', signal: 'Слушаю…', score: 'Оценка распознавания',
    failed: 'Выбранный звук не подтверждён или слишком короткий.',
    model: 'Распознавание не готово. Попробуй ещё раз.', denied: 'Доступ к микрофону запрещён. Разреши доступ и повтори.',
    timeout: 'Время ожидания истекло. Попробуй ещё раз.', microphone: 'Микрофон недоступен или отключён. Подключи его и повтори.',
    progress: 'Путь поезда',
  },
};
const phoneLetters: Record<string, string> = { p:'П', b:'Б', t:'Т', k:'К', a:'А', ɑ:'А', æ:'Ә', ɛ:'Ә', o:'О', ø:'Ө', œ:'Ө', ʊ:'Ұ', y:'Ү', ɯ:'Ы', ɨ:'Ы', ɪ:'І', ɘ:'І', u:'У', h:'Х', s:'С', ʃ:'Ш', m:'М', n:'Н', l:'Л', r:'Р', d:'Д', ɡ:'Г' };
export function trainFeedback(state: TrainState) {
  const copy = trainCopy[state.locale], kk = state.locale === 'kk', letter = state.selected;
  switch (state.status) {
    case 'idle': return '';
    case 'selected': return state.preview === 'error' ? copy.sampleError : copy.sample;
    case 'loading': case 'requesting': case 'checking': case 'stopped': return copy[state.status];
    case 'error': return copy[state.error || 'microphone'];
    case 'listening': return kk ? `«${letter}» дыбысын ${state.mode === 'short' ? 'қысқа' : '2 секунд созып'} айт.` : `Произнеси «${letter}» ${state.mode === 'short' ? 'коротко' : 'протяжно, 2 секунды'}.`;
    case 'arriving': return kk ? `«${letter}» дыбысы расталды. Пойыз жүріп келеді!` : `Звук «${letter}» подтверждён. Поезд едет!`;
    case 'complete': return kk ? `«${letter}» дыбысы расталды. Пойыз жетті!` : `Звук «${letter}» подтверждён. Поезд доехал!`;
    case 'incorrect': {
      if (state.result?.reason !== 'different') return copy.failed;
      const heard = [...new Set(state.result.phones.map(phone => phoneLetters[phone] || '…'))].join(', ');
      return kk ? `Модель ${heard} дыбысын таныды. «${letter}» дыбысы расталмады.` : `Модель услышала: ${heard}. Звук «${letter}» не подтверждён.`;
    }
  }
}
