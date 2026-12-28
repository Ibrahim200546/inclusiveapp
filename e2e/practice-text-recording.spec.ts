import { expect, test } from './fixtures';
test('text recording is React-owned, handles microphone denial, translates and exits', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'ru');
    navigator.mediaDevices.getUserMedia = async () => { throw new Error('denied'); };
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (window as unknown as { showScreen(s: string): void }).showScreen('g4Task3'));
  const screen = page.locator('#g4Task3');
  await expect(screen).toHaveAttribute('data-react-owned', 'true');
  await expect(screen.locator('#textRecordingTitle')).toBeFocused();
  await expect(screen.locator('#g4ReadingConfirmed')).toBeDisabled();
  await screen.locator('#readBtn').click(); await expect(screen.locator('#g4t3Feedback')).not.toBeEmpty();
  await expect(screen.locator('#readBtn')).toBeEnabled(); await expect(screen.locator('#stopReadBtn')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { setLangProfile(s: string): void }).setLangProfile('kk'));
  await expect(screen.locator('section')).toHaveAttribute('lang', 'kk');
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await screen.evaluate(el => el.scrollWidth <= window.innerWidth)).toBe(true);
  await screen.locator('.exercise-back').click(); await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  expect(errors).toEqual([]);
});

test('recording preview gates a single teacher reward and is removed on navigation', async ({ page }) => {
  await page.addInitScript(() => {
   
    const app = window as unknown as { MediaRecorder: unknown; recordingRewards: number; playSuccess(): void };
    navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [{ stop() {} }] }) as unknown as MediaStream;
    app.MediaRecorder = class {
      state = 'inactive'; mimeType = 'audio/wav';
      ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      constructor(public stream: MediaStream) {}
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const bytes = new Uint8Array(16044), view = new DataView(bytes.buffer);
        const str = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
        str(0, 'RIFF'); view.setUint32(4, 16036, true); str(8, 'WAVE'); str(12, 'fmt ');
        view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
        view.setUint32(24, 8000, true); view.setUint32(28, 16000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
        str(36, 'data'); view.setUint32(40, 16000, true);
        this.ondataavailable?.({ data: new Blob([bytes], { type: 'audio/wav' }) }); this.onstop?.();
      }
    };
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const app = window as unknown as { showScreen(s: string): void; recordingRewards: number; playSuccess(): void };
    app.recordingRewards = 0; app.playSuccess = () => { app.recordingRewards++; }; app.showScreen('g4Task3');
  });
  await page.locator('#readBtn').click(); await expect(page.locator('#stopReadBtn')).toBeEnabled();
  await page.locator('#stopReadBtn').click(); await expect(page.locator('#g4ReadingPreview')).toBeVisible();
  await expect(page.locator('#readBtn')).toBeFocused(); // the pressed button moved aside but kept the focus
  await expect(page.locator('#g4ReadingConfirmed')).toBeDisabled();
  await page.locator('#g4ReadingPreview').evaluate((audio: HTMLAudioElement) => audio.play());
  await expect(page.locator('#g4ReadingConfirmed')).toBeEnabled();
  await page.locator('#g4ReadingConfirmed').click(); await expect(page.locator('#g4ReadingConfirmed')).toBeDisabled();
  expect(await page.evaluate(() => (window as unknown as { recordingRewards: number }).recordingRewards)).toBe(1);
  // The praise is shown in place; the main button starts afresh and hands the focus back.
  await expect(page.locator('#g4Task3 .exercise')).toHaveAttribute('data-result', 'correct'); await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.locator('#g4Task3 .exercise-next').click(); await expect(page.locator('#g4ReadingPreview')).toBeHidden(); await expect(page.locator('#readBtn')).toBeFocused();
  await page.locator('#g4Task3 .exercise-back').click(); await expect(page.locator('#g4ReadingPreview')).toHaveCount(0);
});

test('a long poem scrolls from its first line and keeps the controls on the screen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => (window as unknown as { showScreen(s: string): void }).showScreen('g4Task3'));
    await page.locator('#g4MaterialBtn').click();
    await page.locator('#g4ReadingPoem').fill(Array.from({ length: 8 }, (_, i) => `${i} ${'сөз '.repeat(14)}`).join('\n'));
    await page.locator('#g4ReadingMode').selectOption('whole'); await page.locator('#g4ReadingMaterialApply').click();
    await expect(page.locator('#readBtn')).toBeFocused();
    const fits = await page.locator('#g4Task3 .exercise-main').evaluate(main => {
      const card = main.querySelector('.g4-reading-passage')!, text = card.querySelector('p')!; card.scrollTop = 0;
      return { main: main.scrollHeight <= main.clientHeight + 1, top: text.getBoundingClientRect().top >= card.getBoundingClientRect().top };
    });
    expect(fits, `${width}x${height}`).toEqual({ main: true, top: true });
    await page.evaluate(() => (window as unknown as { showScreen(s: string): void }).showScreen('curriculumCatalog'));
  }
});
