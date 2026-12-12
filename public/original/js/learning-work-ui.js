(function () {
  'use strict';
  const data = window.CorexLearning;
  if (!data) return;
  const text = (kk, ru) => window.getProfileLang?.() === 'ru' ? ru : kk;
  const labels = {
    numbers: ['Санды тап', 'Найди число', '🔢'], count: ['Неше рет естідің?', 'Сколько сигналов?', '👏'],
    rhythm: ['Ырғақты таңда', 'Выбери ритм', '🥁'], tempo: ['Тез / Баяу', 'Быстро / Медленно', '⏱️'], pitch: ['Дыбыс биіктігі', 'Высота звука', '🎵'],
  };
  let mode = 'numbers', grade = 0, session, audio, audioContext, generation = 0, playing = false, context = 'breathing';
  let screen, hub, ui, choices = [], saved = false, heardSyllables = false, syllableToken = 0;
  const localized = [];
  const gradeControls = [];
  let juniorGrade = 0, profile = null, ready = false, roundOptions = null;
  const sounds = window.CorexGradeSounds;
  const soundProgramGrade = () => sounds.releasedGrade(grade);
  const grades = window.CorexGrades = {
    select(value) { if (Number.isInteger(value) && value >= 0 && value <= 4) selectGrade(value); },
    recordListening(objective, detail, scope) { return record(objective, detail, 'listening', scope); },
    recordRecognition(objective, detail) { return record(objective, detail, 'recognition'); },
    get current() { return grade; },
    get parent() { return 'grade' + (grade < 2 ? 0 : grade) + 'Menu'; },
  };
  function selectGrade(value) {
    if (value < 2) juniorGrade = value;
    gradeControls.forEach(node => { node.value = String(juniorGrade); });
    if (value === grade) return;
    stop(); grade = value;
    window.dispatchEvent(new Event('learning-grade-change'));
  }
  const stops = new Set();
  function button(label, action, className = 'btn btn-secondary') {
    const node = document.createElement('button'); node.type = 'button'; node.className = className;
    const setLabel = () => { node.textContent = typeof label === 'function' ? label() : label; };
    setLabel(); if (typeof label === 'function') localized.push(setLabel);
    node.addEventListener('click', action); return node;
  }
  function gradePicker() {
    const label = document.createElement('span');
    const update = () => { label.textContent = grade === 2 ? text('2-сынып', 'Класс 2') : text('Ортақ бөлім: 0–1', 'Общий раздел: 0–1'); };
    localized.push(update); window.addEventListener('learning-grade-change', update); update(); return label;
  }

  function stop() {
    generation++; playing = false;
    for (const cancel of stops) cancel(); stops.clear();
    if (audio) { audio.pause(); audio.currentTime = 0; audio = null; }
    if (audioContext) { void audioContext.close().catch(() => {}); audioContext = null; }
    if (ui) ui.listen.disabled = false;
  }
  function learnerKey() {
    const learner = typeof currentUserId === 'string' && currentUserId ? currentUserId : 'guest';
    return 'eduCorex.learning.v1:' + learner;
  }
  function record(objective, result, recordContext = context, scope) {
    try {
      const key = learnerKey(); let previous;
      try { previous = JSON.parse(localStorage.getItem(key) || '{}'); } catch { previous = {}; }
      if (!previous || typeof previous !== 'object' || Array.isArray(previous)) previous = {};
      const recordGrade = scope?.grade ?? grade;
      const copiedPractice = grade === 2 && recordGrade === 2 && scope?.program !== 'legacy-grade-two';
      const sourceGrade = copiedPractice ? soundProgramGrade() : recordGrade;
      const table = scope?.table ?? (5 + 2 * sourceGrade + Number(objective === 'syllable-reading-2'));
      const progressKey = data.progressKey(recordGrade, recordContext, objective, table) + (copiedPractice ? ':junior-copy' : '');
      // Preserve completed vehicle coverage even when replaying the same number of other targets.
      const best = previous[progressKey]?.completed;
      const gradeTwoReplay = recordGrade === 2 && (result.stage || recordContext === 'listening');
      const vehicleReplay = recordGrade === 4 && recordContext === 'recognition' && objective === 'technical:vehicles';
      if (Number.isInteger(best) && ((gradeTwoReplay && best > result.completed)
          || (vehicleReplay && best >= result.completed))) return true;
      const objectiveLinks = recordContext === 'listening' ? data.listeningObjectives?.(sourceGrade, objective) : null;
      previous[progressKey] = { ...result, ...(objectiveLinks?.length ? { objectiveLinks } : {}), grade: recordGrade, table, context: recordContext, objective, ...(copiedPractice ? { sourceGrade, progressScope: 'junior-copy' } : {}), updatedAt: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify(previous));
      return true;
    } catch { return false; }
  }
  function playFile(path) {
    return new Promise((resolve, reject) => {
      const candidate = new Audio(path); audio = window.trackAudio?.(candidate) || candidate;
      let settled = false;
      function finish(error) {
        if (settled) return; settled = true; clearTimeout(timer);
        candidate.removeEventListener('ended', ended); candidate.removeEventListener('error', failed); stops.delete(cancel);
        error ? reject(error) : resolve();
      }
      const ended = () => finish(), failed = () => finish(new Error('Audio unavailable')), cancel = () => finish(new Error('Cancelled'));
      const timer = setTimeout(() => finish(new Error('Audio timeout')), 60000);
      candidate.addEventListener('ended', ended, { once: true }); candidate.addEventListener('error', failed, { once: true }); stops.add(cancel);
      candidate.play().catch(finish);
    });
  }
  function playEvents(events) {
    if (!events.length) throw new Error('No sound events');
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); audioContext = ctx;
    return new Promise((resolve, reject) => {
      let settled = false, remaining = events.length, started = false;
      const oscillators = [];
      function finish(error) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        stops.delete(cancel);
        ctx.removeEventListener('statechange', onStateChange);
        for (const oscillator of oscillators) oscillator.removeEventListener('ended', onEnded);
        if (audioContext === ctx) audioContext = null;
        if (ctx.state !== 'closed') void ctx.close().catch(() => {});
        error ? reject(error) : resolve();
      }
      function onEnded() {
        if (ctx.state !== 'running') finish(new Error('Audio interrupted'));
        else if (--remaining === 0) finish();
      }
      function onStateChange() {
        if (started && ctx.state !== 'running') finish(new Error('Audio interrupted'));
      }
      const cancel = () => finish(new Error('Cancelled'));
      const deadline = Math.max(...events.map(event => event.start + event.duration));
      // A timer can detect a stalled browser; only the audio engine can confirm playback.
      const timer = setTimeout(() => finish(new Error('Audio timeout')), (deadline + 5) * 1000);
      stops.add(cancel);
      ctx.addEventListener('statechange', onStateChange);
      void ctx.resume().then(() => {
        if (settled) return;
        if (ctx.state !== 'running') throw new Error('Audio unavailable');
        started = true;
        const start = ctx.currentTime + .05;
        for (const event of events) {
          const oscillator = ctx.createOscillator(), gain = ctx.createGain();
          oscillators.push(oscillator);
          oscillator.addEventListener('ended', onEnded, { once: true });
          oscillator.frequency.value = event.frequency;
          gain.gain.setValueAtTime(0, start + event.start);
          gain.gain.linearRampToValueAtTime(.12, start + event.start + .01);
          gain.gain.setValueAtTime(.12, start + event.start + event.duration - .02);
          gain.gain.linearRampToValueAtTime(0, start + event.start + event.duration);
          oscillator.connect(gain).connect(ctx.destination); oscillator.start(start + event.start); oscillator.stop(start + event.start + event.duration);
        }
      }).catch(finish);
    });
  }
  async function listen() {
    stop(); const token = generation, item = session?.current;
    if (!item) return;
    ready = false; playing = true; ui.listen.disabled = true; ui.feedback.textContent = text('Тыңдаңыз…', 'Слушайте…');
    setChoicesDisabled(true);
    try {
      if (profile || mode === 'dance') await playFile(item.audio);
      else if (mode === 'numbers') await playFile(window.getProfileLang?.() === 'ru' ? item.audioRu : item.audio);
      else await playEvents(item.events);
      if (generation !== token) return;
      ready = true; playing = false; session.markHeard(); ui.listen.disabled = false; setChoicesDisabled(session.state.answered);
      ui.feedback.textContent = session.state.answered ? '' : text('Жауапты таңдаңыз.', 'Выберите ответ.');
    } catch {
      if (generation !== token) return;
      playing = false; ui.listen.disabled = false; setChoicesDisabled(true);
      ui.feedback.textContent = text('Дыбыс жүктелмеді. «Қайта тыңдау» батырмасын басыңыз.', 'Звук не загрузился. Нажмите «Слушать ещё раз».');
    }
  }
  function setChoicesDisabled(disabled) {
    [...ui.answers.querySelectorAll('button:not(.radial-center-btn)'), ...ui.samples.querySelectorAll('button')].forEach(node => { node.disabled = disabled; });
  }
  function answer(value, node) {
    if (playing || !ready) return;
    const verdict = session.answer(value);
    if (!verdict.accepted) return;
    if (!verdict.correct) {
      ui.feedback.textContent = '';
      if (!window.showWrongAnswer?.(ui.listen)) ui.feedback.textContent = text('Қате', 'Ошибка');
      return;
    }
    ui.feedback.textContent = '';
    if (profile) {
      record(profile.category + ':' + profile.stage, { stage: profile.stage, completed: session.state.results.length, results: session.state.results, attempts: session.state.attempts });
    }
    node.setAttribute('aria-pressed', 'true');
    setChoicesDisabled(true);
    if (typeof window.showReward === 'function') window.showReward(advanceRound);
    else advanceRound();
  }
  function advanceRound() {
    if (!session?.next()) return;
    roundOptions = null;
    ready = false;
    renderRound();
    if (session.current) void listen();
    (session.current ? ui.answers : ui.listen).focus({ preventScroll: true });
  }
  async function compareRhythm(item) {
    stop(); const token = generation; playing = true; setChoicesDisabled(true);
    ui.feedback.textContent = text('Үлгіні тыңдаңыз…', 'Послушайте образец…');
    try {
      await playEvents(item.events);
      if (generation !== token) return;
      playing = false; setChoicesDisabled(session.state.answered || !session.state.heard);
      ui.feedback.textContent = text('Естіген ырғаққа сәйкес жауапты таңдаңыз.', 'Выберите ответ, совпадающий с целевым ритмом.');
    } catch {
      if (generation !== token) return;
      playing = false; setChoicesDisabled(session.state.answered || !session.state.heard);
      ui.feedback.textContent = text('Үлгі ойнатылмады. Қайталап көріңіз.', 'Не удалось проиграть образец. Повторите.');
    }
  }
  function renderRound() {
    stop(); ui.answers.replaceChildren(); ui.samples.replaceChildren(); ui.summary.hidden = true; ui.feedback.textContent = '';
    const title = profile ? text(...sounds.categories[profile.category].labels)
      : mode === 'dance' ? text('Вальс пе, марш па?', 'Вальс или марш?') : text(...labels[mode]);
    ui.title.textContent = title;
    ui.stage.hidden = !profile || sounds.practiceStages(soundProgramGrade(), profile.category).length === 1;
    if (!ui.stage.hidden) {
      const stageLabels = { start: ['Бастапқы · 4', 'Начальный · 4'], extended: ['Кеңейтілген · 6', 'Расширенный · 6'], standard: ['Дыбыстар', 'Звуки'], additional: ['Қосымша +2 дыбыс', 'Дополнительно +2 звука'], vehicles: ['Көлік техникасы', 'Транспортная техника'] };
      ui.stage.replaceChildren(...sounds.practiceStages(soundProgramGrade(), profile.category).map(value => {
        const control = button(text(...stageLabels[value]), () => startRecognition(profile.category, value));
        control.setAttribute('aria-pressed', String(value === profile.stage)); return control;
      }));
    } ui.drawing.hidden = mode !== 'numbers';
    const state = session.state;
    const classContext = !profile && mode !== 'dance' && grade < 2
      ? text('Ортақ бөлім: 0–1', 'Общий раздел: 0–1')
      : text(grade + '-сынып', 'Класс ' + grade);
    ui.counter.textContent = classContext + ' · ' + (state.complete ? state.total : state.index + 1) + ' / ' + state.total;
    ui.samples.hidden = mode !== 'rhythm' || state.complete;
    ui.listen.setAttribute('aria-label', state.complete ? text('Қайта бастау', 'Начать заново') : text('🔊 Қайта тыңдау', '🔊 Слушать ещё раз'));
    ui.listen.firstElementChild.textContent = state.complete ? '↻' : '🔊';
    if (state.complete) {
      ui.answers.className = 'learning-complete-orbit';
      window.CorexExerciseOrbit.layout(ui.answers, title, { centerControl: ui.listen });
      const persisted = saved || record(profile ? profile.category + ':' + profile.stage : mode, { ...(profile && { stage: profile.stage }), completed: state.total, attempts: state.attempts, results: state.results }); saved = true;
      ui.summary.hidden = false; ui.summary.textContent = text(`Орындалды: ${state.total}. Әрекет саны: ${state.attempts}.`, `Выполнено: ${state.total}. Попыток: ${state.attempts}.`);
      if (!persisted) ui.summary.textContent += text(' Нәтиже осы экранда ғана көрсетіледі.', 'Результат доступен только на этом экране.');
      return;
    }
    const available = profile ? (roundOptions ||= sounds.options(profile.items, session.current, sounds.choiceCount(profile))).map(item => ({ value: item.id, label: text(item.kk, item.ru), icon: item.icon }))
      : mode === 'dance' ? data.soundItems('dance').map(item => ({ value: item.answer, label: item.label, icon: item.icon }))
      : mode === 'numbers' ? data.numbers.map(item => ({ value: item.answer, label: String(item.answer) }))
      : mode === 'count' ? [1, 2, 3].map(value => ({ value, label: String(value) }))
      : mode === 'pitch' ? [{ value: 'low', label: text('Төмен', 'Низкий') }, { value: 'mid', label: text('Орташа', 'Средний') }, { value: 'high', label: text('Жоғары', 'Высокий') }]
      : mode === 'tempo' ? [{ value: 'fast', label: text('Тез', 'Быстро') }, { value: 'slow', label: text('Баяу', 'Медленно') }]
      : [{ value: 'one', label: 'ТА' }, { value: 'two', label: 'ТА–ТА' }];
    choices = profile ? available : data.shuffle(available);
    ui.answers.className = mode === 'numbers' ? 'learning-number-grid' : 'learning-sound-options exercise-picture-orbit';
    for (const choice of choices) {
      const node = button(choice.label, () => answer(choice.value, node), ''); node.disabled = true;
      node.dataset.answer = String(choice.value);
      node.setAttribute('aria-pressed', String(state.answered && choice.value === session.current.answer));
      if (mode === 'numbers') {
        node.setAttribute('aria-label', choice.label); node.dataset.number = String(choice.value);
        const accessible = document.createElement('span'); accessible.className = 'exercise-sr-only'; accessible.textContent = choice.label;
        node.replaceChildren(window.CorexExerciseOrbit.number(choice.value), accessible);
        node.style.setProperty('--ink-tilt', (Math.random() * 12 - 6) + 'deg');
      }
      if (mode !== 'numbers') {
        const icon = choice.icon || (mode === 'count' ? '👏' : mode === 'rhythm' ? '🥁' : mode === 'tempo' ? (choice.value === 'fast' ? '🐇' : '🐢')
          : { low: '⬇️', mid: '↔️', high: '⬆️' }[choice.value]);
        window.CorexExerciseOrbit.illustrate(node, icon, choice.label);
      }
      ui.answers.append(node);
      if (mode === 'rhythm') {
        const sample = data.soundItems('rhythm').find(item => item.answer === choice.value);
        const listenSample = button('🔊 ' + choice.label, () => { void compareRhythm(sample); });
        listenSample.setAttribute('aria-label', text('Үлгіні тыңдау: ', 'Послушать образец: ') + choice.label);
        listenSample.disabled = true; ui.samples.append(listenSample);
      }
    }
    window.CorexExerciseOrbit.layout(ui.answers, title, { scattered: mode === 'numbers', centerControl: ui.listen });
    ui.feedback.textContent = state.answered ? '' : text('Тыңда да, таңда.', 'Послушайте и выберите.');
  }
  function startRecognition(category, stage) {
    profile = sounds.profile(soundProgramGrade(), category, stage);
    session = data.create(profile.items); mode = 'recognition'; context = 'recognition';
    roundOptions = null; ready = false; saved = false;
    renderRound(); void listen();
  }
  function startPractice(kind) {
    profile = null; ready = false;
    mode = kind; context = 'listening'; saved = false;
    session = data.create(kind === 'numbers' ? data.numbers : data.soundItems(kind));
    renderRound(); void listen();
  }
  function open(kind) {
    window.showScreen('learningPracticeScreen'); startPractice(kind);
  }
  function radialItem(menu, icon, label, action) {
    const distance = menu.querySelector(':scope > .radial-item')?.style.getPropertyValue('--dist') || '220px';
    const node = button('', action, 'radial-item'), symbol = document.createElement('div'), caption = document.createElement('p');
    symbol.textContent = icon; symbol.setAttribute('aria-hidden', 'true');
    const setLabel = () => {
      caption.textContent = typeof label === 'function' ? label() : label;
      node.setAttribute('aria-label', caption.textContent);
    };
    setLabel(); if (typeof label === 'function') localized.push(setLabel);
    node.append(symbol, caption); menu.append(node);
    const items = [...menu.querySelectorAll(':scope > .radial-item')];
    items.forEach((item, index) => { item.style.setProperty('--angle', (index * 360 / items.length - 90) + 'deg'); item.style.setProperty('--dist', distance); });
    return node;
  }
  function updateSyllableContext() {
    const bar = document.getElementById('learningSyllableContext'); if (!bar) return;
    bar.querySelector('p').textContent = context === 'voice' ? text('Үлгіні тыңдаңыз. Буындарды анық дауыспен қайталаңыз.', 'Послушайте образец. Повторите слоги отчётливым голосом.')
      : context === 'sounds' ? text('Буындарды тыңдап, дыбыстарды анық қайталаңыз.', 'Послушайте слоги и отчётливо повторите звуки.')
      : text('Буындарды бір деммен айтыңыз. Қиналсаңыз, тоқтап, демалыңыз.', 'Произнесите слоги на одном выдохе. Если трудно, остановитесь и отдохните.');
  }
  function initialize() {
    screen = document.createElement('div'); screen.id = 'learningPracticeScreen'; screen.className = 'screen';
    const wrap = document.createElement('div'); wrap.className = 'learning-wrap';
    const title = document.createElement('h2'), counter = document.createElement('p'), feedback = document.createElement('p'), answers = document.createElement('div'), summary = document.createElement('div');
    const samples = document.createElement('div'); samples.className = 'learning-rhythm-samples'; samples.hidden = true;
    answers.tabIndex = summary.tabIndex = -1;
    feedback.className = 'learning-feedback'; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite'); summary.className = 'learning-summary';
    const actions = document.createElement('div'); actions.className = 'learning-actions';
    const listenButton = button('', () => {
      if (!session) return;
      if (session.state.complete) {
        session.restart(); roundOptions = null; ready = false; saved = false; renderRound();
      }
      void listen();
    }, 'learning-orbit-listen');
    const speaker = document.createElement('span'); speaker.setAttribute('aria-hidden', 'true'); speaker.textContent = '🔊'; listenButton.append(speaker);
    const back = button(() => text('⬅ Артқа', '⬅ Назад'), () => window.showScreen(profile || mode === 'dance' ? 'grade0SoundsMenu' : 'learningHubScreen'));
    const drawing = document.createElement('details'); drawing.className = 'learning-drawing';
    const drawingTitle = document.createElement('summary'), hint = document.createElement('p'), canvas = document.createElement('canvas');
    const localizeDrawing = () => {
      drawingTitle.textContent = text('✍ Цифрды жазып көр', '✍ Попробуй написать цифру');
      hint.textContent = text('Саусақпен немесе тінтуірмен жазыңыз. Жауапты жоғарыдағы цифрдан таңдаңыз.', 'Рисуйте пальцем или мышью. Ответ выбирайте среди цифр выше.');
      canvas.setAttribute('aria-label', text('Цифр жазуға арналған орын', 'Область для рисования цифр'));
    }; localizeDrawing(); localized.push(localizeDrawing);
    canvas.width = 640; canvas.height = 260; let previousPoint = null;
    const point = event => { const bounds = canvas.getBoundingClientRect(); return { x: (event.clientX - bounds.left) * canvas.width / bounds.width, y: (event.clientY - bounds.top) * canvas.height / bounds.height }; };
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0) return; canvas.setPointerCapture(event.pointerId); previousPoint = point(event);
      const ctx = canvas.getContext('2d'); ctx.fillStyle = getComputedStyle(canvas).color; ctx.beginPath(); ctx.arc(previousPoint.x, previousPoint.y, 3, 0, Math.PI * 2); ctx.fill();
    });
    canvas.addEventListener('pointermove', event => {
      if (!previousPoint || !canvas.hasPointerCapture(event.pointerId)) return;
      const nextPoint = point(event), ctx = canvas.getContext('2d'); ctx.strokeStyle = getComputedStyle(canvas).color; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(previousPoint.x, previousPoint.y); ctx.lineTo(nextPoint.x, nextPoint.y); ctx.stroke(); previousPoint = nextPoint;
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, () => { previousPoint = null; });
    drawing.append(drawingTitle, hint, canvas, button(() => text('Тазалау', 'Очистить'), () => canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)));
    const stage = document.createElement('div'); stage.className = 'learning-stages'; stage.hidden = true;
    actions.append(back); wrap.append(title, stage, counter, answers, samples, feedback, summary, actions, drawing); screen.append(wrap);
    ui = { title, stage, counter, feedback, answers, summary, listen: listenButton, drawing, samples }; document.querySelector('#grade0Menu').parentElement.append(screen);
    hub = document.createElement('div'); hub.id = 'learningHubScreen'; hub.className = 'screen';
    const flex = document.createElement('div'); flex.className = 'task-flex-container';
    const content = document.createElement('div'); content.className = 'task-content-wrapper';
    const menu = document.createElement('div'); menu.className = 'radial-menu-container active';
    menu.append(button(() => text('Тыңдап үйрен', 'Слушай и учись'), event => window.toggleRadialGradeMenu(event.currentTarget), 'radial-center-btn'));
    for (const kind of Object.keys(labels)) radialItem(menu, labels[kind][2], () => text(...labels[kind]), () => open(kind));
    const gradeChoice = gradePicker(); gradeChoice.className = 'junior-grade-picker';
    const gradeMenu = document.querySelector('#grade0Menu .radial-menu-container'); gradeMenu.before(gradeChoice);
    const navigation = document.createElement('div'); navigation.className = 'learning-hub-nav';
    navigation.append(button(() => text('⬅ Артқа', '⬅ Назад'), () => window.showScreen(grades.parent)));
    navigation.append(gradePicker()); content.append(navigation, menu); flex.append(content); hub.append(flex); screen.after(hub);
    radialItem(document.querySelector('#grade0Menu .radial-menu-container'), '🔢', () => text('Тыңдап үйрен', 'Слушай и учись'), () => window.showScreen('learningHubScreen')).dataset.catalogTarget = 'learningHubScreen';
    for (const [id, kind] of [['grade0DauyspenmMenu', 'voice'], ['grade0VoiceMenu', 'voice']]) {
      const parent = document.querySelector('#' + id + ' .radial-menu-container'); if (!parent) continue;
      const enter = () => { context = kind; heardSyllables = false; syllableToken++; syllableReturn = id; window.showScreen('g0TynysByTask2'); updateSyllableContext(); };
      radialItem(parent, '🎓', () => text('Буындап оқу', 'Чтение по слогам'), enter).dataset.catalogKey = 'syllable-reading:' + kind;
    }
    const originalBack = document.querySelector('#g0TynysByTask2 button[onclick*="grade0TynysByMenu"]');
    if (originalBack) { originalBack.removeAttribute('onclick'); originalBack.addEventListener('click', () => { window.tynsbyStopPlay2?.(); window.showScreen(syllableReturn); }); }
    const bar = document.createElement('div'); bar.id = 'learningSyllableContext'; bar.className = 'learning-context-bar'; bar.append(document.createElement('p'), gradePicker());
    bar.append(button(() => text('⏹ Тоқтату', '⏹ Остановить'), () => window.tynsbyStopPlay2?.()));
    bar.append(button(() => text('Қайта бастау', 'Начать заново'), () => { heardSyllables = false; syllableToken++; result.textContent = ''; window.tynsbyGenerate2?.(); }));
    const result = document.createElement('p'); result.className = 'learning-context-progress'; result.setAttribute('role', 'status');
    bar.append(button(() => text('Педагог: қайталады', 'Педагог: повторил'), () => {
      if (!heardSyllables) { result.textContent = text('Алдымен үлгіні тыңдаңыз.', 'Сначала прослушайте образец.'); return; }
      const persisted = record('syllable-reading-2', { listened: true, repeatedWithTeacher: true, sample: lastSample });
      result.textContent = persisted ? text('✓ Педагог белгісі сақталды.', '✓ Отметка педагога сохранена.') : text('✓ Қайталанды. Нәтиже осы экранда.', '✓ Повторено. Результат на этом экране.');
    })); bar.append(result); document.getElementById('tynsbyWrap2').prepend(bar); updateSyllableContext();
    const priorPlay = window.tynsbyPlayAudioUrl2;
    const priorAudioUrl = window.tynsbyGetYandexAudioUrl2;
    const presetFiles = { 'ТА': 'ta', 'МА': 'ma', 'КО': 'ko', 'РА': 'ra', 'ЛА': 'la' };
    window.tynsbyGetYandexAudioUrl2 = function (syllable) {
      if (String(syllable).toUpperCase() === 'ПА') return Promise.resolve('sounds/curriculum/2d38fc570da73b5ba98a.mp3');
      const file = presetFiles[String(syllable).toUpperCase()];
      return file ? Promise.resolve('sounds/syllable-reading/' + file + '.mp3') : priorAudioUrl(syllable);
    };
    window.tynsbyPlayAudioUrl2 = async function (...args) {
      const token = syllableToken, played = await priorPlay.apply(this, args);
      if (played && token === syllableToken && document.getElementById('g0TynysByTask2').classList.contains('active') ) {
        lastSample = args[2] || document.getElementById('tynsbyInput2').value;
        heardSyllables = true;
        record('syllable-reading-2', { listened: true, repeatedWithTeacher: false, sample: lastSample });
        result.textContent = text('✓ Үлгі тыңдалды. Енді қайталаңыз.', '✓ Образец прослушан. Теперь повторите.');
      }
      return played;
    };
    const invalidate = () => { heardSyllables = false; syllableToken++; result.textContent = ''; };
    document.getElementById('tynsbyInput2').addEventListener('input', invalidate);
    document.getElementById('tynsbyPresets2').addEventListener('click', invalidate, true);
    const previousShow = window.showScreen;
    window.showScreen = function (id) {
      stop();
      const match = /^grade([0234])Menu$/.exec(id);
      if (match) selectGrade(match[1] === '0' ? juniorGrade : Number(match[1]));
      const destination = document.getElementById(id);
      if (id === 'g0Task5') {
        destination.append(wrap); const result = previousShow(id);
        startPractice('dance'); return result;
      }
      if (destination?.classList.contains('recognition-screen')) {
        // Grade 3 «Аспаптар» uses the «Әншілердің дауысы» layout (js/g3-instruments.js).
        if (window.CorexG3Instruments?.handles(grade, destination.dataset.category)) {
          wrap.remove(); profile = null; const result = previousShow(id);
          window.CorexG3Instruments.start(destination); return result;
        }
        window.CorexG3Instruments?.unmount();
        destination.append(wrap); const result = previousShow(id);
        startRecognition(destination.dataset.category); return result;
      }
      if (id === 'learningPracticeScreen') screen.append(wrap);
      else profile = null;
      if (id === 'g0TynysByTask2' && !['grade0DauyspenmMenu', 'grade0VoiceMenu', 'grade0SoundsMenu'].includes(document.querySelector('.screen.active')?.id)) {
        context = 'breathing'; syllableReturn = 'grade0TynysByMenu'; heardSyllables = false;
      }
      if (id !== 'g0TynysByTask2') { syllableToken++; window.tynsbyStopPlay2?.(); }
      const result = previousShow(id); updateSyllableContext(); return result;
    };
    let lastLanguage = window.getProfileLang?.() || 'kk';
    window.addEventListener('profile-language-change', () => {
      const language = window.getProfileLang?.() || 'kk';
      // Existing navigation reapplies the same language after every screen change.
      if (language === lastLanguage) return;
      lastLanguage = language;
      stop(); invalidate(); window.tynsbyStopPlay2?.(); localized.forEach(update => update()); updateSyllableContext();
      if (wrap.closest('.screen')?.classList.contains('active')) { ready = false; renderRound(); }
    });
    window.addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  }
  let lastSample = '';
  let syllableReturn = 'grade0TynysByMenu';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize); else initialize();
})();
