import { expect, test } from './fixtures';
import catalog from '../src/features/practice/choiceExercises/catalog.json' with { type: 'json' };

const screens = [...Object.keys(catalog), 'g0Task1', 'g2Task5', 'g3Task2', 'g4Task2', 'g3SingerVoices', 'g3FolkSongs',
  'g0TaskDybysAzhyratu', 'g0SentenceEkpin', 'g2MathMisaldary', 'g2Punctuation', 'speechPyramids',
  'g0DShakJattugu', 'g0DShakTapsyrma', 'sentenceBuilderScreen', 'g2VerbModule', 'g0DauyspTask1', 'voicePresenceScreen', 'g0TynysByOneBreath', 'g4Task3', 'g0TaskFrog', 'g0TaskRepeatRhythm',
  'grade0SpatialMatrixScreen', 'g0ArticulationMap', 'g0ArticulationLessons', 'g0QSoundAdventure', 'g0AutumnStory', 'g0Task2'];

type Step = { prompt?: string; display?: string; options?: { label: string }[]; orderItems?: { label: string }[]; groups?: string[]; promptImage?: unknown };
type FitApp = Window & {
  showScreen(id: string): void; practiceListening: { open(mode: string): void };
  CorexCurriculumContent: { lessons: { id: string; grade: number; steps: Step[] }[] }; CorexCurriculumUI: { openLesson(lesson: unknown): void };
};

for (const [width, height] of [[1440, 900], [1366, 650], [390, 844], [320, 568], [844, 390]]) {
  test(`every answer exercise fits ${width}x${height} without scrolling`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    // Recordings never end here: only the layout is measured.
    await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => new Promise(() => {}); });
    await page.goto('/'); await page.locator('#curriculumCatalog.active').waitFor();
    const { count, scrolling } = await page.evaluate(async screens => {
      const app = window as unknown as FitApp, scrolling: string[] = []; let count = 0;
      await document.fonts.ready;
      const measure = async (name: string) => {
        await new Promise(done => setTimeout(done, 20));
        const main = document.querySelector('.screen.active .exercise-main')!, root = document.documentElement; count++;
        if (main.scrollHeight > main.clientHeight + 1 || root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) scrolling.push(name);
      };
      for (const mode of ['numbers', 'rhythm', 'tempo', 'pitch', 'count', 'dance']) { app.practiceListening.open(mode); await measure(mode); }
      for (const screen of screens) { app.showScreen(screen); await measure(screen); }
      // Reading: every ready example, because the text sets the height.
      for (const suffix of ['', '2', '3', '4']) {
        app.showScreen('g0TynysByTask' + suffix); await measure('reading' + suffix);
        for (const example of Array.from(document.querySelectorAll<HTMLElement>(`#tynsbyPresets${suffix} button`))) { example.click(); await measure('reading' + suffix + example.textContent); }
      }
      app.showScreen('grade3Menu'); app.showScreen('g0Task3'); await measure('g0Task3');
      // The longest step stands for its lesson.
      const size = ({ prompt, display, options, orderItems, groups, promptImage }: Step) =>
        JSON.stringify([prompt, display, options?.map(o => o.label), orderItems?.map(o => o.label), groups]).length + (promptImage ? 200 : 0);
      for (const lesson of app.CorexCurriculumContent.lessons) {
        app.CorexCurriculumUI.openLesson({ ...lesson, steps: [[...lesson.steps].sort((a, b) => size(b) - size(a))[0]] });
        await measure(lesson.grade + '/' + lesson.id);
      }
      return { count, scrolling };
    }, screens);
    expect(count).toBeGreaterThan(100); expect(scrolling).toEqual([]);
  });
}
