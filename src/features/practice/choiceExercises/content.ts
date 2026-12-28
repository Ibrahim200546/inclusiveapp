import catalog from './catalog.json';
import activities from './activities.json';
import extraLearning from '../data/extraLearning.json';
export interface Choice { id: string; labels: string[]; image?: string; src?: string; seconds?: number; gain?: number; direction?: string }
export interface Exercise { title: string[]; prompt: string[]; back: string; feedback: string; choices: Choice[]; /** Teacher recordings: the dialog needs them, intonation may use them instead of the ready set. */
  samples?: 'required' | 'optional' }
const paths: Record<string, (id: string) => string> = {
  g2Task1: id => `sounds/transport/${id === 'moto' ? 'motorcycle' : id}.mp3`,
  g0TaskSyllables: id => `sounds/syllables/word_${id}.mp3`,
  g2Task3: id => `sounds/Alippe/Alippe_${id.toLowerCase()}.mp3`,
  g2Task4: id => `sounds/math/${id}.mp3`,
  g2Task6: id => `sounds/musical_tales/${({ redridinghood: 'red_riding_hood', threebears: 'three_bears', snowwhite: 'snow_white' } as Record<string, string>)[id] || id}.mp3`,
  g2Task7: id => `sounds/technical_noises/${id === 'machinegun' ? 'machine_gun' : id}.mp3`,
  g3Task1: id => `sounds/music_tempo/${id}.mp3`,
  g3Task3: id => `sounds/ekpin/${id}buin.mp3`,
  g3Task4: id => `sounds/appliances/${id}.mp3`,
  g3Task5: id => `sounds/wword/${id === 'familiar' ? 'tanis' : id}.mp3`,
  g3Task6: id => `sounds/national_songs/${id}.mp3`,
  g4Task1: id => `sounds/stories/story_${id}.mp3`,
  g4Task4: id => `sounds/technical/${id === 'sewing' ? 'sewing_machine' : id}.mp3`,
  g4Task5: id => `sounds/igrak/${id === '6' ? '6 хлопок' : `${id} хлопков`}.mp3`,
  g4Task7: id => `sounds/human/${id}.mp3`,
  g0TaskTech4: id => `sounds/technical/${id === 'sewing' ? 'sewing_machine' : id}.mp3`,
};
export const exercises: Record<string, Exercise> = Object.fromEntries(Object.entries(catalog).map(([screen, item]) => [screen, {
  ...item, choices: item.choices.map(choice => ({ ...choice, src: paths[screen]?.(choice.id), ...(screen === 'g4Task6' ? { direction: choice.id } : {}) })),
}]));
for (const [mode, activity] of Object.entries(activities)) {
  const grade = mode === 'dialog' ? 4 : mode === 'intonation' ? 3 : 2;
  exercises[mode] = { ...activity, back: `grade${grade}Menu`, feedback: grade === 2 ? `g2Feedback-${mode}` : `g${grade}t2Feedback`,
    choices: activity.choices.map(choice => ({ ...choice, labels: choice.labels.map(label => `${choice.icon} ${label}`.trim()) })), samples: mode === 'dialog' ? 'required' : mode === 'intonation' ? 'optional' : undefined };
}
export const propertyModes = ['duration', 'volume', 'claps'];
exercises.g0Task1 = { title: ['🔊 Дыбысты тану', '🔊 Распознавание звука'], prompt: ['Дыбыс естілді ме?', 'Был ли звук?'], back: 'grade0SoundsMenu', feedback: 'g0t1Feedback', choices: [
  { id: 'true', labels: ['Иә', 'Да'], seconds: .5, gain: .12 }, { id: 'false', labels: ['Жоқ', 'Нет'], seconds: .5, gain: 0 },
] };
export const choiceScreenIds = [...Object.keys(catalog), 'g0Task1', 'g2Task5', 'g3Task2', 'g4Task2'];
export function exerciseKey(screen: string, mode: string) { return screen === 'g2Task5' ? mode : screen === 'g3Task2' ? 'intonation' : screen === 'g4Task2' ? 'dialog' : screen; }
export function hasAllSamples(key: string, samples: Record<string, unknown>) {
  const exercise = exercises[key];
  return Boolean(exercise?.samples) && exercise.choices.every(choice => samples[choice.id]);
}
export function exerciseItems(key: string, samples: Record<string, { src: string }>) {
  const own = hasAllSamples(key, samples);
  const choices = exercises[key].choices.map(c => ({ ...c, answer: c.id, src: own ? samples[c.id].src : c.src }));
  if (key === 'g0TaskSyllables') return [...choices, ...extraLearning.syllables.filter(word => word.count <= 3).map(word => ({ id: word.word, answer: String(word.count), labels: [word.word, word.word], src: word.audio }))];
  return choices;
}
