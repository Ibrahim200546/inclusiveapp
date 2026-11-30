import { expect, test } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

test('junior additional recordings play locally and keep separate progress', async ({ page }) => {
  test.setTimeout(90000);
  const played: string[] = [];
  await page.setViewportSize({ width: 320, height: 760 });
  await page.exposeFunction('observeSupplementRecording', (url: string) => played.push(url));
  await page.addInitScript(() => {
    localStorage.setItem('locale', 'kk');
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/instruments/')) {
        this.playbackRate = 3;
        void (window as unknown as { observeSupplementRecording(url: string): void }).observeSupplementRecording(this.src);
      }
      return play.call(this);
    };
  });
  await page.goto('/practice');
  const parent = await openGrade(page, 0);
  await openModule(page, parent, 'listening');
  await (await findRadialEntry(page, 'data-activity', 'g0Task3')).click();
  const lesson = page.locator('#g0Task3'), answers = lesson.locator('[data-answer]');
  const stage = lesson.getByRole('button', { name: 'Қосымша +2 дыбыс', exact: true });
  await expect(answers).toHaveCount(2);
  await stage.click();
  await expect(stage).toHaveAttribute('aria-pressed', 'true');
  await expect(answers).toHaveCount(3);
  const targets: string[] = [];
  for (let i = 0; i < 4; i++) {
    await expect(answers.first()).toBeEnabled({ timeout: 18000 });
    const id = new URL(played.at(-1)!).pathname.split('/').at(-1)!.replace('.mp3', '');
    targets.push(id);
    await lesson.locator('[data-answer="' + id + '"]').click();
    const reward = page.locator('#rewardModal');
    await expect(reward).toBeVisible();
    await reward.locator('button').click();
    await expect(reward).toBeHidden();
  }
  expect(targets.sort()).toEqual(['asatayak', 'dombra', 'guitar', 'violin']);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}')))
    .toMatchObject({ 'grade:0:table:5:recognition:instruments:additional': { completed: 4 } });
  const center = lesson.locator('.learning-orbit-listen');
  await expect(lesson.locator('.learning-actions button')).toHaveCount(1);
  await expect(lesson.locator('.learning-actions button')).toContainText('Артқа');
  await expect(center).toHaveAccessibleName('Қайта бастау');
  await center.click();
  await expect(center).toHaveAccessibleName('🔊 Қайта тыңдау');
  await expect(lesson.locator('.learning-wrap > p').first()).toContainText('1 / 4');
  await lesson.getByRole('button', { name: 'Дыбыстар', exact: true }).click();
  await expect(answers).toHaveCount(2);
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}'))))
    .toEqual(['grade:0:table:5:recognition:instruments:additional']);
});

test('CC0 human recordings are distinct and decode in the browser', async ({ page }) => {
  await page.goto('/practice');
  const clips = await page.evaluate(async () => {
    const ctx = new AudioContext();
    try {
      return await Promise.all(['snore', 'sigh'].map(async name => {
        const response = await fetch('sounds/human/' + name + '.mp3');
        if (!response.ok) throw new Error(name + ': ' + response.status);
        const clip = await ctx.decodeAudioData(await response.arrayBuffer());
        const peak = clip.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0);
        return { name, duration: clip.duration, peak };
      }));
    } finally { await ctx.close(); }
  });
  expect(clips.map(x => x.name)).toEqual(['snore', 'sigh']);
  expect(clips.every(x => x.peak > 0.1 && x.peak < 1)).toBe(true);
  expect(clips[0].duration).toBeCloseTo(4.65, 1);
  expect(clips[1].duration).toBeCloseTo(3.5, 1);
});
