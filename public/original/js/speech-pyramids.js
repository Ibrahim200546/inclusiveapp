/* Card #46: progressive Kazakh sentence models from the teacher's reference. */
(() => {
  'use strict';
  const root = document.getElementById('speechPyramids');
  if (!root) return;
  const chains = [
    ['Бала', 'Бала тепті', 'Бала доп тепті', 'Бала далада доп тепті', 'Бала далада жүгіріп доп тепті'],
    ['Қыз', 'Қыз оқиды', 'Қыз кітап оқиды', 'Қыз үйде кітап оқиды', 'Қыз үйде отырып кітап оқиды'],
    ['Мысық', 'Мысық ұйықтайды', 'Мысық диванда ұйықтайды', 'Мысық жұмсақ диванда ұйықтайды', 'Мысық жұмсақ диванда тәтті ұйықтайды'],
    ['Анам', 'Анам тамақ пісірді', 'Анам асүйде тамақ пісірді', 'Анам асүйде дәмді тамақ пісірді', 'Анам таңертең асүйде дәмді тамақ пісірді'],
    ['Құс', 'Құс ұшады', 'Құс аспанда ұшады', 'Құс биік аспанда ұшады', 'Құс биік аспанда қанатын қағып ұшады'],
    ['Ата', 'Ата отырады', 'Ата бақшада отырады', 'Ата бақшада газет оқып отырады', 'Ата таңертең бақшада газет оқып отырады'],
  ];
  const tr = (kk, ru) => window.getProfileLang?.() === 'ru' ? ru : kk;
  let backTo, selected = -1, step = 0, playing = null, timer, revision = 0, ui;

  function add(parent, tag, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    parent.append(element);
    return element;
  }
  function control(parent, action, className) {
    const button = add(parent, 'button', className);
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
  }
  function stop() {
    revision++;
    clearTimeout(timer);
    if (playing) {
      playing.onend = playing.onerror = null;
      playing = null;
      window.speechSynthesis?.cancel();
    }
    if (!ui) return;
    ui.stop.disabled = true;
    for (const row of ui.rows.querySelectorAll('.is-speaking')) row.classList.remove('is-speaking');
  }
  function say(index) {
    stop();
    const synth = window.speechSynthesis;
    const voice = synth?.getVoices().find(v => /^kk(?:[-_]|$)/i.test(v.lang) && v.localService);
    if (!voice || !window.SpeechSynthesisUtterance) {
      ui.status.textContent = tr('Бұл құрылғыда жергілікті қазақша дауыс жоқ. Сөйлемді мәтіннен оқуға болады.',
        'На устройстве нет локального казахского голоса. Предложение можно прочитать на экране.');
      return;
    }
    window.stopContentPlayback?.();
    const sentence = chains[selected][index];
    const sound = new SpeechSynthesisUtterance(sentence);
    sound.voice = voice;
    sound.lang = voice.lang;
    sound.rate = 0.8;
    const token = revision;
    const finish = failed => {
      if (token !== revision) return;
      if (failed) stop();
      else {
        clearTimeout(timer);
        playing = null;
        ui.stop.disabled = true;
        ui.rows.children[index]?.firstElementChild.classList.remove('is-speaking');
      }
      ui.status.textContent = failed ? tr('Дыбыс ойналмады. Қайта тыңдап көріңіз.', 'Не удалось воспроизвести звук. Попробуйте ещё раз.') : '';
    };
    playing = sound;
    sound.onend = () => finish(false);
    sound.onerror = () => finish(true);
    ui.stop.disabled = false;
    ui.rows.children[index]?.firstElementChild.classList.add('is-speaking');
    ui.status.textContent = tr('Тыңдаңыз…', 'Слушайте…');
    timer = setTimeout(() => finish(true), 15000);
    try { synth.speak(sound); } catch { finish(true); }
  }
  function render() {
    const chain = chains[selected];
    ui.heading.textContent = tr('Сөйлем құрау', 'Составляем предложения');
    ui.hint.textContent = tr('Сөзді таңдаңыз. Әр жолды басып тыңдаңыз. «Келесі» сөйлемді толықтырады.',
      'Выберите слово. Нажмите на строку, чтобы прослушать её. «Далее» дополняет предложение.');
    ui.back.textContent = tr('Артқа', 'Назад');
    ui.stop.textContent = tr('Тоқтату', 'Остановить');
    ui.reset.textContent = tr('Қайта бастау', 'Начать заново');
    ui.orbit.setAttribute('aria-label', tr('Сөйлемдерді таңдау', 'Выбор предложения'));
    ui.next.disabled = !chain;
    ui.next.textContent = !chain ? tr('Сөзді таңда', 'Выберите слово')
      : step >= chain.length - 1 ? tr('Қайтадан', 'Сначала') : tr('Келесі', 'Далее');
    ui.orbit.querySelectorAll('[data-chain]').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === selected));
    });
    ui.rows.replaceChildren();
    if (!chain) return;
    for (let index = 0; index <= step; index++) {
      const item = add(ui.rows, 'li');
      const row = control(item, () => say(index), 'sentence-pyramid-row');
      row.setAttribute('aria-label', chain[index]);
      row.lang = 'kk';
      const previous = new Set((chain[index - 1] || '').split(' '));
      for (const word of chain[index].split(' ')) {
        const part = add(row, previous.has(word) ? 'span' : 'mark');
        part.textContent = word;
      }
    }
  }
  function reset() {
    stop();
    selected = -1;
    step = 0;
    ui.status.textContent = '';
    render();
  }
  function initialize() {
    const panel = add(root, 'div', 'sentence-pyramid-panel');
    const actions = add(panel, 'div', 'sentence-pyramid-actions');
    const back = control(actions, () => { stop(); backTo?.(); }, 'btn btn-secondary');
    const resetButton = control(actions, reset, 'btn btn-secondary');
    const stopButton = control(actions, () => { stop(); ui.status.textContent = ''; }, 'btn btn-secondary');
    const heading = add(panel, 'h2');
    heading.tabIndex = -1;
    const hint = add(panel, 'p');
    const orbit = add(panel, 'div', 'sentence-pyramid-orbit');
    orbit.setAttribute('role', 'group');
    const items = chains.map((chain, index) => {
      const button = control(orbit, () => { selected = index; step = 0; render(); say(0); });
      button.textContent = chain[0];
      button.dataset.chain = String(index);
      button.lang = 'kk';
      return button;
    });
    const next = control(orbit, () => {
      const chain = chains[selected];
      if (!chain) return;
      step = (step + 1) % chain.length;
      render();
      say(step);
    });
    window.CorexExerciseOrbit.layout(orbit, 'Сөйлем құрау', { items, centerControl: next });
    const status = add(panel, 'p', 'sentence-pyramid-status');
    status.setAttribute('role', 'status');
    const rows = add(panel, 'ol', 'sentence-pyramid-rows');
    ui = { back, reset: resetButton, stop: stopButton, heading, hint, orbit, next, status, rows };
    new MutationObserver(() => {
      if (!root.classList.contains('active')) stop();
    }).observe(root, { attributeFilter: ['class'] });
    window.addEventListener('profile-language-change', () => {
      if (root.classList.contains('active')) reset();
    });
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  }
  window.CorexSpeechPyramids = { open(onBack) {
    if (!ui) initialize();
    backTo = onBack;
    reset();
    window.showScreen(root.id);
    ui.heading.focus({ preventScroll: true });
  } };
})();
