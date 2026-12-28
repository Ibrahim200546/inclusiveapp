import content from './sounds.json';
import { shuffle } from '../learning/session';
import type { ListeningItem } from '../learning/content';
type Category = { labels: [string, string]; icon: string; screen: string; sounds: [number, string, string, string, string, string][] };
const categories = content.categories as unknown as Record<string, Category>;
const supplementalRecordings = content.supplementalRecordings as unknown as Category['sounds'];
const { supplements, inlineExtras } = content as unknown as Record<'supplements' | 'inlineExtras', Record<string, [string, string][]>>;
function stages(grade: number, category: string) {
  if (grade === 2 && category === 'instruments') return ['start', 'extended'];
  if (grade === 4 && category === 'technical') return ['standard', 'vehicles'];
  return ['standard'];
}
/** Stages offered for practice: level 1 adds two optional recordings to some categories. */
function practiceStages(grade: number, category: string) {
  return grade < 2 && category in supplements ? [...stages(grade, category), 'additional'] : stages(grade, category);
}
function lookup([source, id]: [string, string]) {
  return (source === 'additional' ? supplementalRecordings : categories[source].sounds).find(([, key]) => key === id)!;
}
function profile(grade: number, category: string, stage = stages(grade, category)[0]) {
  if (!Number.isInteger(grade) || grade < 0 || grade > 4 || !Object.prototype.hasOwnProperty.call(categories, category) || !practiceStages(grade, category).includes(stage)) throw new Error('Unknown sound profile');
  let rows = categories[category].sounds.filter(([first]) => first <= grade);
  let objectiveCodes = (content.objectives as Record<string, string[][]>)[category]?.[grade] || [];
  if (grade < 2 && stage === 'standard' && category in inlineExtras) rows = [...rows, ...inlineExtras[category].map(lookup)];
  // Supplemental practice does not certify a programme objective.
  if (stage === 'additional') { rows = [...rows, ...supplements[category].map(lookup)]; objectiveCodes = []; }
  if (stage === 'start') { rows = rows.slice(0, 4); objectiveCodes = ['2.1.1.1']; }
  if (stage === 'vehicles') { rows = categories.transport.sounds.filter(([, id]) => ['car', 'truck', 'tractor'].includes(id)); objectiveCodes = ['4.1.1.17']; }
  return { grade, table: 5 + 2 * grade, exerciseId: 'recognition', category, stage, objectiveCodes,
    items: rows.map(([, id, kk, ru, icon, audio]) => ({ id, answer: id, kk, ru, icon, audio })) };
}
function options(items: ListeningItem[], target: ListeningItem, count = 3) {
  return shuffle([target, ...shuffle(items.filter(item => item.id !== target.id)).slice(0, count - 1)]);
}
/** The current grade 2 programme follows the shared 0–1 section. */
const releasedGrade = (grade: number) => grade === 2 ? 0 : grade;
/** Level 1 shows every sound of the lesson; supplements and upper classes show at most three. */
function choiceCount({ grade, stage, items }: { grade: number; stage: string; items: ListeningItem[] }) {
  return stage === 'additional' || grade >= 2 ? Math.min(3, items.length) : items.length;
}
export const soundLibrary = { categories, stages, practiceStages, supplementalRecordings, profile, options, releasedGrade, choiceCount };
