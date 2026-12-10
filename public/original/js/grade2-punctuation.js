/* Grade 2 speech, Trello #48. Reference supplies text/keys only, never executable code. */
(() => {
  'use strict';
  const screen = document.getElementById('g2Punctuation');
  if (!screen) return;
  const bank = [
    ['Атың кім', '?'],
    ['Күн жарқырап тұр', '.'],
    ['Алақай, біз жеңдік', '!'],
    ['Қоян қайда тұрады', '?'],
    ['Менде әдемі доп бар', '.'],
    ['Неткен әдемі гүл', '!'],
    ['Сен ертегілерді жақсы көресің бе', '?'],
    ['Анам кітап оқып отыр', '.'],
    ['Ой, қандай қатты дыбыс', '!'],
    ['Сабақ қашан басталады', '?'],
  ];
  const signs = [['?', 'Сұрау белгісі', 'Вопросительный знак'], ['!', 'Леп белгісі', 'Восклицательный знак'], ['.', 'Нүкте', 'Точка']];
  const tr = (kk, ru) => window.getProfileLang?.() === 'ru' ? ru : kk;
  let tasks, index, score, tried, answered, timer, goBack, ui, renderedLanguage;
  const visible = () => screen.classList.contains('active');
  function node(tag, parent, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text) result.textContent = text;
    parent.append(result);
    return result;
  }
  function button(parent, className, text, handler) {
    const result = node('button', parent, className, text);
    result.type = 'button';
    result.addEventListener('click', handler);
    return result;
  }
  function setRound() {
    answered = false;
    tried = new Set();
  }
  function start() {
    clearTimeout(timer);
    tasks = window.CorexLearning.shuffle(bank);
    index = 0;
    score = 0;
    setRound();
    render(true);
  }
  function advance() {
    clearTimeout(timer);
    if (!visible() || !answered || index >= tasks.length) return;
    index++;
    setRound();
    render(true);
  }
  function choose(sign) {
    if (!visible() || index >= tasks.length || answered || tried.has(sign) || document.getElementById('errorModal')?.open) return;
    if (tasks[index][1] !== sign) {
      tried.add(sign);
      update();
      window.showWrongAnswer(ui.choices.find(control => !control.disabled));
      return;
    }
    if (!tried.size) score++;
    answered = true;
    update();
    window.showReward(advance);
    // The shared dialog still offers immediate continuation; prevent firing
    // after leaving this screen or after the learner continues manually.
    if (answered && visible()) timer = setTimeout(() => {
      if (visible() && answered) window.closeModal();
    }, 1450);
  }
  function update() {
    const done = index === tasks.length;
    ui.counter.textContent = tr('Тапсырма', 'Задание') + ': ' + (done ? tasks.length : index + 1) + ' / ' + tasks.length;
    ui.score.textContent = tr('Бірінші әрекетте', 'С первой попытки') + ': ' + score + ' / ' + tasks.length;
    ui.progress.value = index;
    ui.orbit.hidden = done;
    ui.replay.hidden = !done;
    ui.sentence.textContent = done ? '' : tasks[index][0] + (answered ? tasks[index][1] : '');
    ui.choices.forEach(control => {
      const sign = control.dataset.sign;
      control.disabled = done || answered || tried.has(sign);
      control.classList.toggle('g2-punctuation-correct', answered && tasks[index]?.[1] === sign);
    });
  }
  function render(focus = false) {
    renderedLanguage = tr('kk', 'ru');
    screen.replaceChildren();
    const done = index === tasks.length;
    const panel = node('div', screen, 'curriculum-panel g2-punctuation-panel');
    const toolbar = node('div', panel, 'curriculum-toolbar');
    button(toolbar, 'btn btn-secondary', tr('⬅ Артқа', '⬅ Назад'), () => {
      clearTimeout(timer);
      goBack();
    });
    const title = node('h2', panel, '', done ? tr('Жарайсың!', 'Молодец!') : tr('Тыныс белгілерін тап!', 'Найди знак препинания!'));
    title.tabIndex = -1;
    if (!done) node('p', panel, '', tr('Сөйлемді оқы да, соңына тиісті тыныс белгісін таңда.', 'Прочитай предложение и выбери знак в конце.'));
    const stats = node('div', panel, 'g2-punctuation-stats');
    const counter = node('span', stats);
    const scoreLabel = node('span', stats);
    scoreLabel.setAttribute('role', 'status');
    const progress = node('progress', panel, 'g2-punctuation-progress');
    progress.max = tasks.length;
    progress.setAttribute('aria-label', tr('Ойын барысы', 'Ход упражнения'));
    const orbit = node('div', panel, 'g2-punctuation-orbit');
    orbit.setAttribute('role', 'group');
    orbit.setAttribute('aria-label', tr('Тыныс белгілері', 'Знаки препинания'));
    const sentence = node('p', orbit, 'g2-punctuation-sentence');
    sentence.lang = 'kk';
    sentence.tabIndex = -1;
    const choices = signs.map(([sign, kk, ru], position) => {
      const control = button(orbit, 'g2-punctuation-choice', sign, () => choose(sign));
      control.dataset.sign = sign;
      control.dataset.position = String(position);
      control.setAttribute('aria-label', tr(kk, ru));
      return control;
    });
    const replay = button(panel, 'btn btn-secondary', tr('Қайта ойнау', 'Сыграть ещё раз'), start);
    ui = { counter, score: scoreLabel, progress, orbit, sentence, choices, replay };
    update();
    if (focus) (done || index === 0 ? title : sentence).focus({ preventScroll: true });
  }
  new MutationObserver(() => {
    if (!visible()) clearTimeout(timer);
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('profile-language-change', () => {
    if (visible() && ui && renderedLanguage !== tr('kk', 'ru')) render();
  });
  window.addEventListener('pagehide', () => clearTimeout(timer));
  window.CorexGrade2Punctuation = {
    open(back) {
      if (window.CorexGrades?.current !== 2) return;
      goBack = back;
      window.showScreen(screen.id);
      start();
    },
  };
})();
