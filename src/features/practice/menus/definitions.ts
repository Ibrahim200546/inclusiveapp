import type { Lesson } from '../curriculum/types';
import type { SoundLibrary } from '../learning/listeningStore';
import type { ListeningMode } from '../learning/content';

export type MenuAction =
  | { kind: 'screen'; screen: string }
  | { kind: 'articulation' }
  | { kind: 'listening'; mode: Exclude<ListeningMode, 'recognition'> }
  | { kind: 'syllables' }
  | { kind: 'lesson'; lesson: Lesson };

export interface MenuEntry {
  id: string; labels: [string, string]; icon: string; action: MenuAction; soundCategory?: string;
}
/** A group of exercises. The catalog sorts them into modules; the group id gives an exercise its context. */
export interface GradeMenuDefinition { id: string; entries: MenuEntry[]; grade?: number }

function screen(screen: string, icon: string, kk: string, ru: string): MenuEntry {
  return { id: screen, labels: [kk, ru], icon, action: { kind: 'screen', screen } };
}
const soundsEntry = () => screen('grade0SoundsMenu', '🔊', 'Дыбыспен жұмыс', 'Работа со звуком');
const articulation = (): MenuEntry => ({ id: 'articulation', icon: '👄', labels: ['Дыбыс картасы', 'Карта звуков'], action: { kind: 'articulation' } });
const syllables = (): MenuEntry => ({ id: 'syllables', icon: '🎓', labels: ['Буындап оқу', 'Чтение по слогам'], action: { kind: 'syllables' } });

export function createGradeMenus(sounds: SoundLibrary): GradeMenuDefinition[] {
  const menus: GradeMenuDefinition[] = [];
  const add = (id: string, entries: MenuEntry[], grade?: number) => { menus.push({ id, entries, grade }); };
  add('grade0Menu', [
    soundsEntry(), screen('grade0DauyspenmMenu', '🗣️', 'Дауыспен жұмыс', 'Работа с голосом'),
    screen('grade0TynysByMenu', '🫁', 'Тыныспен жұмыс', 'Дыхательные упражнения'), articulation(),
    screen('sentenceModuleScreen', '🧩', 'Сөйлем', 'Предложение'),
    screen('grade0SpatialMatrixScreen', '🧭', 'Кеңістікке бағдарлау', 'Ориентация в пространстве'),
    screen('learningHubScreen', '🔢', 'Тыңдап үйрен', 'Слушай и учись'),
  ]);
  add('sentenceModuleScreen', [
    screen('g2VerbModule', '🏃', 'Етістік', 'Глагол'),
    screen('sentenceBuilderScreen', '🧩', 'Сөйлем құрастыру', 'Составление предложения'),
    screen('g0SentenceEkpin', '🔠', 'Екпінді әріп', 'Ударная буква'),
  ]);
  add('grade0DauysShakMenu', [
    screen('g0DShakJattugu', '🏋️', 'Жаттығу', 'Упражнение'),
    screen('g0DShakTapsyrma', '📝', 'Тапсырма', 'Задание'),
    screen('g0ArticulationLessons', '👄', 'Артикуляция', 'Артикуляция'),
    screen('g0QSoundAdventure', 'Қ', 'Жоғалған Қ', 'Пропавшая Қ'),
    screen('g0AutumnStory', '🍂', 'Күзгі оқиға', 'Осенняя история'),
  ]);

  const recognition = (category: string): MenuEntry => {
    const definition = sounds.categories[category];
    return { ...screen(definition.screen, definition.icon, ...definition.labels), soundCategory: category,
      ...(category === 'instruments' && { labels: ['Аспаптар', 'Инструменты'] as [string, string] }) };
  };
  add('grade0SoundsMenu', [
    { ...screen('g0Task1', '🔊', 'Тану', 'Распознавание') },
    recognition('instruments'), recognition('animals'),
    { ...screen('g0Task5', '💃', 'Вальс / марш', 'Вальс / марш') },
    recognition('nature'), recognition('transport'), recognition('household'), recognition('wild'),
    { ...screen('g0TaskSyllables', '👏', 'Буындар', 'Слоги') },
    recognition('technical'), recognition('emotion'),
    { id: 'repeat-rhythm', icon: '🥁', labels: ['Ырғақты қайталау', 'Повтори ритм'],
      action: { kind: 'screen', screen: 'g0TaskRepeatRhythm' } },
  ]);
  add('grade0VoiceMenu', [
    screen('g0Task2', '🚂', 'Поезд', 'Поезд'), screen('g0TaskFrog', '🐸', 'Бақа', 'Лягушка'),
    syllables(),
  ]);
  add('grade0DauyspenmMenu', [
    screen('g0DauyspTask1', '🎙️', 'Дауыстап, жай, сыбырлап', 'Громко, обычно, шёпотом'), screen('grade0DauysShakMenu', '📞', 'Дауыс шақыру', 'Вызов голоса'),
    screen('grade0VoiceMenu', '🎤', 'Дауыс', 'Голос'), syllables(),
  ]);
  add('grade0TynysByMenu', [
    { id: 'one-breath', icon: '🌬️', labels: ['Бір тыныспен оқу', 'Чтение на одном дыхании'],
      action: { kind: 'screen', screen: 'g0TynysByOneBreath' } },
  ]);
  add('grade2Menu', [
    screen('g2Task3', '🔤', 'С-Ш', 'С-Ш'), screen('g2Task4', '📐', 'Математика', 'Математика'),
    screen('g2Task5', '⏱️', 'Сипаты', 'Свойства'), screen('g2Task6', '🎭', 'Ертегілер', 'Сказки'), articulation(), soundsEntry(),
  ], 2);
  add('grade3Menu', [
    screen('g3Task1', '🎼', 'Ырғақ', 'Ритм'), screen('g3Task2', '😊', 'Интонация', 'Интонация'),
    screen('g3Task3', '📝', 'Екпін', 'Ударение'), screen('g3Task5', '🗣️', 'Сөздер', 'Слова'),
    screen('g3SingerVoices', '🎙️', 'Әншілердің дауысы', 'Голоса певцов'), screen('g3FolkSongs', '🎶', 'Халық әндері', 'Народные песни'),
    screen('g3Task6', '🎤', 'Әндер', 'Песни'), articulation(), soundsEntry(),
  ], 3);
  add('grade4Menu', [
    screen('g4Task1', '📖', 'Әңгіме', 'Рассказ'), screen('g4Task2', '💬', 'Диалог', 'Диалог'),
    screen('g4Task3', '📚', 'Мәтін', 'Текст'), screen('g4Task5', '🥁', 'Ырғақ', 'Ритм'),
    screen('g4Task6', '🧭', 'Бағыт', 'Направление'), articulation(), soundsEntry(),
  ], 4);
  add('learningHubScreen', [
    ['numbers', '🔢', 'Санды тап', 'Найди число'], ['count', '👏', 'Неше рет естідің?', 'Сколько сигналов?'],
    ['rhythm', '👏', 'Ырғақты таңда', 'Выбери ритм'], ['tempo', '⏱️', 'Тез / Баяу', 'Быстро / Медленно'],
    ['pitch', '🎹', 'Дыбыс биіктігі', 'Высота звука'],
  ].map(([mode, icon, kk, ru]) => ({ id: mode, icon, labels: [kk, ru], action: { kind: 'listening', mode: mode as Exclude<ListeningMode, 'recognition'> } })));

  menus.find(menu => menu.id === 'grade0SoundsMenu')!.entries.push({
    ...screen('voicePresenceScreen', '🎤', 'Дауыс бар ма?', 'Есть ли голос?'),
  });
  return menus;
}
