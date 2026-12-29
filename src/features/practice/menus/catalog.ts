import { lessonIcon } from '../curriculum/presentation';
import { identity } from '../curriculum/session';
import type { Lesson } from '../curriculum/types';
import type { GradeMenuDefinition, MenuAction } from './definitions';
import { russianTitle } from './lessonTitles';
import { isFormerMenu } from './screens';

/** Thematic modules of a class, in menu order: the same order in every class. */
export const modules = {
  listening: { labels: ['Тыңдау', 'Слушаем'], icon: '🎧' },
  phonetics: { labels: ['Дыбыстау', 'Произносим'], icon: '👄' },
  speech: { labels: ['Сөйлеу', 'Речь'], icon: '🗣️' },
  breathing: { labels: ['Тыныс', 'Дыхание'], icon: '🫁' },
  sentence: { labels: ['Сөйлем', 'Предложения'], icon: '🧩' },
  comprehension: { labels: ['Түсіну', 'Понимание'], icon: '📖' },
  math: { labels: ['Математика', 'Математика'], icon: '🔢' },
  spatial: { labels: ['Бағыттар', 'Ориентация'], icon: '🧭' },
} as const satisfies Record<string, { labels: readonly [string, string]; icon: string }>;
export type ModuleKey = keyof typeof modules;
export const moduleKeys = Object.keys(modules) as ModuleKey[];

export interface CatalogItem {
  id: string; labels: [string, string]; icon: string; module: ModuleKey; action: MenuAction;
  /** Menu the activity came from: the exercise reads its context and its «Артқа» target from it. */
  source?: string;
  /** Key of the saved lesson result. */
  progressKey?: string;
}
export interface Topic { key: string; labels: [string, string]; items: CatalogItem[] }
type TopicName = [key: string, kk: string, ru: string];

/** Grade 2 repeats the shared 0–1 programme and keeps its own progress. */
export const isJuniorProgram = (grade: number) => grade <= 2;
export const juniorCopy = (lesson: Lesson): Lesson => ({ ...lesson, grade: 2, sourceGrade: lesson.grade, progressScope: 'junior-copy' });

const activityModules: [RegExp, ModuleKey][] = [
  [/^(g2Task4|numbers|count)$/, 'math'],
  [/Spatial|^g4Task6$/, 'spatial'],
  [/^(sentenceBuilderScreen|g2VerbModule|g0SentenceEkpin)$/, 'sentence'],
  [/^one-breath$/, 'breathing'],
  [/^(articulation|g0ArticulationLessons|g0QSoundAdventure|g0TaskSyllables|g2Task3)$/, 'phonetics'],
  [/^(g0AutumnStory|g2Task6|g4Task[123])$/, 'comprehension'],
  [/^(rhythm|tempo|pitch|repeat-rhythm|voicePresenceScreen|g3Task1|g4Task5|g3SingerVoices|g3FolkSongs|g0Task1|g0Task5)$/, 'listening'],
];
function activityModule(id: string, category?: string): ModuleKey {
  return category ? 'listening' : activityModules.find(([pattern]) => pattern.test(id))?.[1] ?? 'speech';
}
const titles: Record<string, [string, string]> = {
  g0Task2: ['Пойыз', 'Поезд'],
  syllables: ['Буындап оқу (Дауыс)', 'Чтение по слогам (Голос)'],
  sentenceBuilderScreen: ['Сөйлем құрастыру', 'Составь предложение'],
  g0DShakJattugu: ['Дауыс шақыру · жаттығу', 'Вызов голоса · упражнение'],
  g0DShakTapsyrma: ['Дауыс шақыру · тапсырма', 'Вызов голоса · задание'],
  g3Task2: ['Интонация · 2', 'Интонация · 2'],
};

function activities(grade: number, menus: GradeMenuDefinition[]): CatalogItem[] {
  const junior = isJuniorProgram(grade), seen = new Set<string>(), result: CatalogItem[] = [];
  const own = `grade${grade}Menu`;
  for (const menu of menus) {
    // Upper classes share only the recognition sounds with the junior menus.
    const shared = !junior && menu.id === 'grade0SoundsMenu';
    if (junior ? menu.grade !== undefined : menu.id !== own && !shared) continue;
    for (const entry of menu.entries) {
      const { action } = entry;
      if (action.kind === 'lesson' || (action.kind === 'screen' && isFormerMenu(action.screen))) continue;
      if (seen.has(entry.id) || (shared && !entry.soundCategory)) continue;
      seen.add(entry.id);
      result.push({ id: entry.id, labels: titles[entry.id] ?? entry.labels, icon: entry.icon, action, source: menu.id,
        module: activityModule(entry.id, entry.soundCategory) });
    }
  }
  return result;
}

const screenLesson = (id: string, module: ModuleKey, icon: string, screen: string, kk: string, ru: string): CatalogItem =>
  ({ id, module, icon, labels: [kk, ru], action: { kind: 'screen', screen } });

function lessonItem(lesson: Lesson, id = lesson.id, suffix: [string, string] = ['', '']): CatalogItem {
  return { id, labels: [lesson.title + suffix[0], russianTitle(lesson.title) + suffix[1]], icon: lessonIcon(lesson),
    module: lesson.id === 'one-breath' ? 'breathing' : lesson.category,
    action: { kind: 'lesson', lesson }, progressKey: identity(lesson) };
}
function juniorLessons(lessons: Lesson[]): CatalogItem[] {
  const preparatory = new Set(lessons.filter(lesson => lesson.grade === 0).map(lesson => lesson.id));
  return lessons.filter(lesson => lesson.grade < 2).flatMap(lesson => {
    // The breathing exercise and «Дыбыс ажырату» replace these two drafts in the shared section.
    if (lesson.id === 'one-breath') return [];
    if (lesson.id === 'voice-strength') return lesson.grade === 1 ? []
      : [screenLesson('dybys-azhyratu', 'speech', '🎧', 'g0TaskDybysAzhyratu', 'Дыбыс ажырату', 'Различение звуков')];
    const repeated = lesson.grade === 1 && preparatory.has(lesson.id);
    return [lessonItem(lesson, repeated ? lesson.id + '-variant-1' : lesson.id, repeated ? [' · 2-нұсқа', ' · вариант 2'] : undefined)];
  });
}
function catalogLessons(grade: number, lessons: Lesson[]): CatalogItem[] {
  if (grade < 2) return [...juniorLessons(lessons),
    screenLesson('speech-pyramids', 'speech', '🧩', 'speechPyramids', 'Сөйлем құрау', 'Составляем предложения')];
  if (grade === 2) return [
    ...juniorLessons(lessons).map(item => {
      if (item.action.kind !== 'lesson') return item;
      const lesson = juniorCopy(item.action.lesson);
      return { ...item, action: { ...item.action, lesson }, progressKey: identity(lesson) };
    }),
    screenLesson('math-misaldary', 'math', '🧮', 'g2MathMisaldary', 'Математика мысалдары', 'Математические примеры'),
    screenLesson('g2-punctuation', 'speech', '❓', 'g2Punctuation', 'Тыныс белгілерін тап!', 'Найди знак препинания!'),
  ];
  return lessons.filter(lesson => lesson.grade === grade).map(lesson => lessonItem(lesson));
}

export function catalogItems(grade: number, lessons: Lesson[], menus: GradeMenuDefinition[]): CatalogItem[] {
  return [...catalogLessons(grade, lessons), ...activities(grade, menus)];
}
export function modulesFor(items: CatalogItem[]) {
  return moduleKeys.filter(key => items.some(item => item.module === key));
}

function topicOf({ id, module, labels }: CatalogItem): TopicName | null {
  const title = labels[0].split(' · ')[0];
  switch (module) {
    case 'listening':
      if (/^(g0Task3|g0Task5|g3Task1|g4Task5|g3SingerVoices|g3FolkSongs|rhythm|tempo|pitch|repeat-rhythm)$/.test(id)) return ['music', 'Музыка', 'Музыка'];
      if (/^(g0Task4|g0Task6|g0TaskWild)$/.test(id)) return ['nature', 'Табиғат', 'Природа'];
      return ['everyday', 'Күнделікті дыбыстар', 'Звуки вокруг'];
    case 'phonetics':
      if (soundPair(labels[0])) return vowels.includes(title[0]) ? ['vowels', 'Дауысты дыбыстар', 'Гласные'] : ['consonants', 'Дауыссыз дыбыстар', 'Согласные'];
      if (/syllable|Syllables|^g2Task3$/.test(id)) return ['syllables', 'Буындар', 'Слоги'];
      return ['articulation', 'Артикуляция', 'Артикуляция'];
    case 'comprehension':
      if (/Диалог/.test(title) || id === 'g4Task2') return ['dialogues', 'Диалогтар', 'Диалоги'];
      if (/phrase|sentence/.test(id)) return ['phrases', 'Сөйлемдер', 'Фразы'];
      if (/objects/.test(id)) return ['objects', 'Заттар', 'Предметы'];
      // «unfamiliar» texts are about nature; test them before the «familiar» school ones.
      if (/walk|seed|birds|unfamiliar|extended-15/.test(id)) return ['nature', 'Табиғат', 'Природа'];
      if (/library|school|familiar|extended-14|disputed/.test(id)) return ['school', 'Мектеп пен кітаптар', 'Школа и книги'];
      return ['stories', 'Әңгімелер', 'Истории'];
    case 'speech':
      if (id === 'g2-punctuation') return ['punctuation', 'Тыныс белгілері', 'Знаки препинания'];
      if (id === 'speech-pyramids') return ['speech-pyramids', 'Сөйлемдер', 'Предложения'];
      if (/Frog|^g0Task2$|DShak/.test(id)) return ['games', 'Дауыс ойындары', 'Игры с голосом'];
      if (/stress|^g3Task[35]$|syntagm/.test(id)) return ['words', 'Сөздер мен екпін', 'Слова и ударение'];
      return ['voice', 'Дауыс пен интонация', 'Голос и интонация'];
    case 'math':
      if (/times|multiply/.test(id)) return ['multiply', 'Көбейту', 'Умножение'];
      if (/division/.test(id)) return ['division', 'Бөлу', 'Деление'];
      if (/compar|^g2Task4$/.test(id)) return ['signs', 'Таңбалар', 'Знаки'];
      return ['numbers', 'Сандар', 'Числа'];
    default: return null;
  }
}
export const vowels = 'АӘЕЁИІОӨУҰҮЫЭЮЯ';
/** «А–Ә» → its two letters; null for any other title. */
export function soundPair(title: string): [string, string] | null {
  const match = /^([А-ЯӘҒҚҢӨҰҮҺІЁ])\s*[–—-]\s*([А-ЯӘҒҚҢӨҰҮҺІЁ])$/u.exec(title);
  return match && [match[1], match[2]];
}

/** Every task of a module at once, under topic headings; a short module needs none. */
export function moduleTopics(module: ModuleKey, all: CatalogItem[]): Topic[] {
  const items = all.filter(item => item.module === module), topics: Topic[] = [];
  if (items.length <= 6) return [{ key: '', labels: ['', ''], items }];
  for (const item of items) {
    const [key, kk, ru] = topicOf(item) ?? ['', '', ''];
    let topic = topics.find(other => other.key === key);
    if (!topic) { topic = { key, labels: [kk, ru], items: [] }; topics.push(topic); }
    topic.items.push(item);
  }
  return topics;
}
const searchable = (text: string) => text.normalize('NFC').toLowerCase().replace(/[\s–—-]+/g, '');
/** Finds tasks of the whole class by a part of the title in either language. */
export function searchItems(query: string, items: CatalogItem[]) {
  const wanted = searchable(query);
  return items.filter(item => item.labels.some(label => searchable(label).includes(wanted)));
}
