export interface StressWord { picture: string; before: string; stressed: string; after: string }
export interface StressTopic { labels: [string, string]; icon: string; words: StressWord[] }

/** The stressed letter is written in brackets: АН[А]. */
function words(source: [string, string][]): StressWord[] {
  return source.map(([picture, marked]) => {
    const [, before, stressed, after] = /^(.*)\[(.)\](.*)$/u.exec(marked)!;
    return { picture, before, stressed, after };
  });
}
export const stressTopics: StressTopic[] = [
  { labels: ['Отбасы', 'Семья'], icon: '👨‍👩‍👧', words: words([['👩', 'АН[А]'], ['👴', 'АТ[А]'], ['👵', 'ӘЖ[Е]'], ['👨', 'ӘК[Е]'], ['👶', 'БАЛ[А]'], ['👧', 'Қ[Ы]З'], ['👦', '[Ұ]Л']]) },
  { labels: ['Жануарлар', 'Животные'], icon: '🐾', words: words([['🐄', 'СИ[Ы]Р'], ['🐱', 'МЫС[Ы]Қ'], ['🐶', '[И]Т'], ['🐑', 'Қ[О]Й'], ['🐴', 'ЖЫЛҚ[Ы]'], ['🐰', 'ҚО[Я]Н'],
    ['🐻', 'А[Ю]'], ['🐟', 'БАЛ[Ы]Қ'], ['🐦', 'Қ[Ұ]С'], ['🐔', 'ТАУ[Ы]Қ'], ['🐘', 'П[І]Л'], ['🐺', 'ҚАСҚ[Ы]Р'], ['🦁', 'АРЫСТ[А]Н'], ['🐪', 'ТҮЙ[Е]']]) },
  { labels: ['Тамақ', 'Еда'], icon: '🍽️', words: words([['🍎', 'АЛМ[А]'], ['🥛', 'С[Ү]Т'], ['🍞', 'Н[А]Н'], ['🍉', 'ҚАРБ[Ы]З'], ['🍌', 'БАН[А]Н'], ['🍵', 'Ш[А]Й'], ['🥄', 'ҚАС[Ы]Қ'], ['🍈', 'ҚАУ[Ы]Н']]) },
  { labels: ['Заттар', 'Предметы'], icon: '🎒', words: words([['🚗', 'КӨЛ[І]К'], ['📖', 'КІТ[А]П'], ['✏️', 'ҚАРЫНД[А]Ш'], ['🏠', '[Ү]Й'], ['🔑', 'К[І]ЛТ'], ['🪑', 'ОРЫНД[Ы]Қ'], ['⚽', 'Д[О]П'], ['🎈', 'Ш[А]Р']]) },
  { labels: ['Табиғат', 'Природа'], icon: '🌿', words: words([['☀️', 'К[Ү]Н'], ['🌙', '[А]Й'], ['⭐', 'ЖҰЛД[Ы]З'], ['🌸', 'Г[Ү]Л'], ['🌳', 'АҒ[А]Ш'], ['⛰️', 'Т[А]У'], ['❄️', 'Қ[А]Р'], ['🌧️', 'ЖАҢБ[Ы]Р']]) },
];
