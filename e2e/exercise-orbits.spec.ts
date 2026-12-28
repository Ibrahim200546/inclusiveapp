import { test, expect, openClass, openEntry, openModule, type Locator } from './fixtures';

async function clearMotion(orbit: Locator) {
  await expect.poll(() => orbit.evaluate(element => (element.closest('.screen') || element).getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity))).toBe(false);
}
/** The sound button and every answer are large enough, apart from each other and reachable. */
async function geometry(screen: Locator) {
  const controls = screen.locator('.exercise-source, .exercise-answer');
  expect(await controls.evaluateAll(items => {
    const boxes = items.map(item => item.getBoundingClientRect());
    return boxes.every((box, i) => box.width >= 47 && box.height >= 47 && box.left >= 0 && box.right <= innerWidth && boxes.every((other, j) => i === j || box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top));
  })).toBe(true);
  for (const control of await controls.all()) {
    await control.evaluate(node => node.scrollIntoView({ block: 'center', inline: 'nearest' }));
    expect(await control.evaluate(node => { const b = node.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!hit && node.contains(hit); })).toBe(true);
  }
}
for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
  test(`all listening modes use readable cards at ${viewport.width}`, async ({ page }) => {
    test.setTimeout(90000); await page.setViewportSize(viewport);
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { localStorage.setItem('profileLang', 'kk'); });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const modes = [['Санды тап', 'numbers', 'math'], ['Неше рет естідің?', 'count', 'math'], ['Ырғақты таңда', 'rhythm', 'listening'],
      ['Тез / Баяу', 'tempo', 'listening'], ['Дыбыс биіктігі', 'pitch', 'listening']] as const;
    for (const [index, [label, mode, module]] of modes.entries()) {
      await openEntry(page, mode, module);
      // The pointer still rests where the menu card was; its hover effect would move an answer.
      await page.mouse.move(0, 0);
      const lesson = page.locator('#learningPracticeScreen'), answers = lesson.locator('.exercise-answers'), listen = lesson.locator('.exercise-source');
      await expect(page.locator('#learningPracticeScreen h2')).toContainText(label); await clearMotion(answers); await geometry(lesson);
      if (label === 'Санды тап') {
        await expect(answers.locator('svg.handwritten-number')).toHaveCount(10);
        const positions = await answers.locator('[data-number]').evaluateAll(nodes => nodes.map(n => n.getAttribute('style')));
        await page.screenshot({ path: `docs/trello-verification/numbers-radial-${viewport.width}.png`, fullPage: true });
        await expect(page.getByRole('button', { name: 'Қайта бастау', exact: true })).toHaveCount(0);
        await listen.click();
        expect(await answers.locator('[data-number]').evaluateAll(nodes => nodes.map(n => n.getAttribute('style')))).toEqual(positions);
        const canvas = page.locator('.learning-drawing canvas'); await page.locator('.learning-drawing summary').click();
        await canvas.scrollIntoViewIfNeeded(); const box = (await canvas.boundingBox())!;
        await page.mouse.move(box.x + 30, box.y + 30); await page.mouse.down(); await page.mouse.move(box.x + 65, box.y + 50, { steps: 5 }); await page.mouse.up();
        expect(await canvas.evaluate(c => (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, 640, 260).data.some((value, i) => i % 4 === 3 && value > 0))).toBe(true);
        await page.getByRole('button', { name: 'Тазалау', exact: true }).click();
        expect(await canvas.evaluate(c => (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, 640, 260).data.some((value, i) => i % 4 === 3 && value > 0))).toBe(false);
        await page.locator('.learning-drawing summary').click(); // The drawing sheet lies over the task.
        // Listening again never hides the answers.
        await expect(listen).toBeEnabled({ timeout: 15000 }); await listen.click();
        await expect(answers.locator('[data-number]')).toHaveCount(10);
      } else {
        for (const item of await answers.locator(':scope > button').all()) {
          await expect(item.locator(':scope > .exercise-picture')).toHaveAttribute('aria-hidden', 'true');
          await expect(item.locator(':scope > .exercise-caption')).toHaveText(await item.getAttribute('aria-label') || '');
          expect(await item.evaluate(n => {
            const picture = n.querySelector('.exercise-picture')!.getBoundingClientRect(), caption = n.querySelector('.exercise-caption')!.getBoundingClientRect();
            return caption.top >= picture.bottom && caption.left >= 0 && caption.right <= innerWidth;
          })).toBe(true);
          const caption = item.locator('.exercise-caption');
          await caption.evaluate(n => n.scrollIntoView({ block: 'center', inline: 'nearest' }));
          expect(await caption.evaluate(n => {
            const b = n.getBoundingClientRect(), y = b.y + b.height / 2;
            return [b.left + 2, b.right - 2].every(x => { const hit = document.elementFromPoint(x, y); return !!hit && n.contains(hit); });
          })).toBe(true);
        }
        await page.evaluate(() => scrollTo(0, 0));
        await clearMotion(answers);
        await page.screenshot({ path: `docs/trello-verification/listening-pictures-${index}-${viewport.width}.png`, fullPage: true });
      }
      await page.locator('#learningPracticeScreen').getByRole('button', { name: 'Артқа' }).click();
    }
    await openModule(page, 'phonetics');
    await page.locator('#curriculumCatalog [data-lesson]').first().click();
    await expect(page.locator('#curriculumPractice .curriculum-simple-choices')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `docs/trello-verification/curriculum-radial-${viewport.width}.png`, fullPage: true }); expect(errors).toEqual([]);
  });
}

test('every lesson of the programme is reachable and readable in its module', async ({ page }) => {
  test.setTimeout(120_000); await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  for (const grade of [0, 2, 3, 4]) {
    // Grade 2 repeats the junior programme and adds two lessons of its own.
    const programme = grade === 2 ? 0 : grade;
    const expected = await page.evaluate(grade => {
      const { lessons } = (window as unknown as { CorexCurriculumContent: { lessons: { id: string; grade: number }[] } }).CorexCurriculumContent;
      return lessons.filter(item => item.grade === grade || (grade === 0 && item.grade === 1))
        // «Один выдох» and the second voice-strength lesson have exercises of their own.
        .filter(item => !(grade === 0 && (item.id === 'one-breath' || (item.grade === 1 && item.id === 'voice-strength'))))
        .map(item => grade === 0 && item.id === 'voice-strength' ? 'dybys-azhyratu'
          : grade === 0 && item.grade === 1 && lessons.some(other => other.grade === 0 && other.id === item.id) ? item.id + '-variant-1' : item.id);
    }, programme);
    if (grade === 0) expected.push('speech-pyramids');
    if (grade === 2) expected.push('g2-punctuation', 'math-misaldary');
    const found: string[] = [], catalog = page.locator('#curriculumCatalog');
    await openClass(page, grade);
    // A class shows only the modules it has tasks for.
    const modules = await catalog.locator('[data-curriculum-module]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-curriculum-module')!));
    for (const module of modules) {
      await openModule(page, module);
      expect(await catalog.locator('#curriculum-lessons button').evaluateAll(nodes => nodes.every(node => {
        const box = node.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth && node.scrollWidth <= node.clientWidth;
      }))).toBe(true);
      found.push(...await catalog.locator('[data-lesson]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-lesson')!)));
    }
    expect(found.sort()).toEqual(expected.sort()); expect(new Set(found).size).toBe(found.length);
  }
});
