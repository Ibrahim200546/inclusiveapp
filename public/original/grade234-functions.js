


// ========== 2-СЫНЫП ТАПСЫРМАЛАРЫ ==========

// ========== ДЫБЫС ҰЗАҚТЫҒЫН ШЕКТЕУ ==========
const MAX_AUDIO_DURATION_G234 = 5; // 5 секунд

function limitAudioDurationG234(audioElement) {
  if (!audioElement) return;

  // Трекерге қосу
  if (typeof trackAudio === 'function') trackAudio(audioElement);

  // Ограничиваем воспроизведение до 5 секунд
  const stopAudioAfterLimit = () => {
    setTimeout(() => {
      if (!audioElement.paused && audioElement.currentTime > 0) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
    }, MAX_AUDIO_DURATION_G234 * 1000);
  };

  audioElement.play().catch(e => { });
  stopAudioAfterLimit();
}

// Глобальные переменные для 2-сынып
let currentVehicle = '';
let currentSyllableWord = '';
let currentSyllableCount = 0;
let currentLetter = '';
let currentMathAnswer = '';
let currentMusicalTale = '';
let currentTechnicalNoise = '';
// currentDirection and currentHumanSoundG4 declared in 4-сынып globals section below
// === WEB AUDIO API for 3D Spatial Sound (Дыбыс бағыты) ===
let spatialAudioCtx = null;

function getSpatialAudioCtx() {
  if (!spatialAudioCtx) {
    spatialAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (spatialAudioCtx.state === 'suspended') spatialAudioCtx.resume();
  return spatialAudioCtx;
}

function createSpatialSoundBuffer(ctx, type) {
  const duration = 1.5;
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleRate * duration; i++) {
    let sample = Math.random() * 2 - 1;
    if (type === 'low') sample *= Math.sin(i * 0.01);
    if (type === 'high') sample *= (i / (sampleRate * duration));
    data[i] = sample;
  }
  return buffer;
}

function playSpatial3D(x, y, z, type) {
  const ctx = getSpatialAudioCtx();
  const source = ctx.createBufferSource();
  source.buffer = createSpatialSoundBuffer(ctx, type);

  const panner = ctx.createPanner();
  panner.panningModel = 'HRTF';
  panner.distanceModel = 'inverse';
  panner.positionX.value = x;
  panner.positionY.value = y;
  panner.positionZ.value = z;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.7, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.4);

  source.connect(panner).connect(gain).connect(ctx.destination);
  source.start();
}

function playDirectionSound() {
  const directions = ['left', 'right', 'front', 'back'];
  const direction = directions[Math.floor(Math.random() * directions.length)];
  currentDirection = direction;

  // Map direction to 3D coordinates
  const coordMap = {
    'left': { x: -5, y: 0, z: 0, type: 'mid' },
    'right': { x: 5, y: 0, z: 0, type: 'mid' },
    'front': { x: 0, y: 0, z: -5, type: 'high' },
    'back': { x: 0, y: 0, z: 5, type: 'low' }
  };

  const coords = coordMap[direction];
  playSpatial3D(coords.x, coords.y, coords.z, coords.type);

  const feedback = document.getElementById('g4t6Feedback');
  if (feedback) {
    feedback.innerHTML = '🎧 Тыңдаңыз... Дыбыс қай жақтан шықты?';
    feedback.className = 'feedback';
  }
}

// ТАПСЫРМА 1: Көліктер дыбысы
function checkVehicle(choice) {
  console.log('checkVehicle called with choice:', choice);
  console.log('currentVehicle value:', currentVehicle);

  const feedback = document.getElementById('g2t1Feedback');
  if (!currentVehicle) {
    console.log('No vehicle sound played yet');
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (choice === currentVehicle || (choice === 'moto' && (currentVehicle === 'motorcycle' || currentVehicle === 'moto'))) {
    console.log('Correct answer!');
    feedback.innerHTML = "Дұрыс! Бұл - " + (choice === 'moto' ? 'Мотоцикл' : choice);
    feedback.className = "feedback success";
    showReward();
    currentVehicle = '';
  } else {
    console.log('Wrong answer');
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 2: Буындар (работает для 0-сынып и 2-сынып)
function checkSyllables(count) {
  const feedback = document.getElementById('g0tSyllablesFeedback') || document.getElementById('g2t2Feedback');
  if (!currentSyllableCount) {
    feedback.innerHTML = "Алдымен сөзді тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (count === currentSyllableCount) {
    feedback.innerHTML = "Дұрыс! " + count + " буын!";
    feedback.className = "feedback success";
    showReward();
    currentSyllableCount = 0;
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 3: С-Ш, З-Ж айыру
function checkLetter(letter) {
  const feedback = document.getElementById('g2t3Feedback');
  if (!currentLetter) {
    feedback.innerHTML = "Алдымен сөзді тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (letter === currentLetter) {
    feedback.innerHTML = "Дұрыс! Дыбыс: " + letter;
    feedback.className = "feedback success";
    showReward();
    currentLetter = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 4: Математика тілі
function checkMath(choice) {
  const feedback = document.getElementById('g2t4Feedback');
  if (!currentMathAnswer) {
    feedback.innerHTML = "Алдымен терминді тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const mathNames = {
    'plus': 'Қосу',
    'minus': 'Азайту',
    'more': 'Артық',
    'less': 'Кем'
  };

  if (choice === currentMathAnswer) {
    feedback.innerHTML = "Дұрыс! Бұл: " + mathNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentMathAnswer = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 5: Дыбыс сипаты
// ТАПСЫРМА 6: Музыкалық ертегілер
function playRandomMusicalTale() {
  const tales = ['redridinghood', 'pinocchio', 'threebears', 'snowwhite'];
  const chosen = tales[Math.floor(Math.random() * tales.length)];
  currentMusicalTale = chosen;

  const audioMap = {
    'redridinghood': 'redRidingHoodAudio',
    'pinocchio': 'pinocchioAudio',
    'threebears': 'threeBearsAudio',
    'snowwhite': 'snowWhiteAudio'
  };

  const audio = document.getElementById(audioMap[chosen]);
  if (audio) {
    limitAudioDurationG234(audio);
  } else {
    alert("Аудио файл табылмады! sounds/musical_tales/" + chosen + ".mp3");
  }
}

function checkMusicalTale(choice) {
  const feedback = document.getElementById('g2t6Feedback');
  if (!currentMusicalTale) {
    feedback.innerHTML = "Алдымен ертегіні тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const taleNames = {
    'redridinghood': 'Қызыл телпек',
    'pinocchio': 'Буратино',
    'threebears': 'Үш аю',
    'snowwhite': 'Ақшақар'
  };

  if (choice === currentMusicalTale) {
    feedback.innerHTML = "Дұрыс! Бұл: " + taleNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentMusicalTale = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 7: Техникалық дыбыстар
function playRandomTechnicalNoise() {
  const noises = ['rifle', 'machinegun', 'cannon'];
  const chosen = noises[Math.floor(Math.random() * noises.length)];
  currentTechnicalNoise = chosen;

  const audioMap = {
    'rifle': 'rifleAudio',
    'machinegun': 'machineGunAudio',
    'cannon': 'cannonAudio'
  };

  const audio = document.getElementById(audioMap[chosen]);
  if (audio) {
    limitAudioDurationG234(audio);
  } else {
    alert("Аудио файл табылмады! sounds/technical_noises/" + chosen + ".mp3");
  }
}

function checkTechnicalNoise(choice) {
  const feedback = document.getElementById('g2t7Feedback');
  if (!currentTechnicalNoise) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const noiseNames = {
    'rifle': 'Мылтық атысы',
    'machinegun': 'Пулемет',
    'cannon': 'Зеңбірек'
  };

  if (choice === currentTechnicalNoise) {
    feedback.innerHTML = "Дұрыс! Бұл: " + noiseNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentTechnicalNoise = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ========== 3-СЫНЫП ТАПСЫРМАЛАРЫ ==========

// Глобальные переменные для 3-сынып
let currentMusicTempo = '';
let currentStress = 0;
let currentAppliance = '';
let currentWordType = '';
let currentNationalSong = '';

// ТАПСЫРМА 1: Музыкалық ырғақ
function checkMusicTempo(tempo) {
  const feedback = document.getElementById('g3t1Feedback');
  if (!currentMusicTempo) {
    feedback.innerHTML = "Алдымен музыканы тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const tempoNames = { 'fast': 'Жылдам', 'medium': 'Орташа', 'slow': 'Баяу' };

  if (tempo === currentMusicTempo) {
    feedback.innerHTML = "Дұрыс! Қарқын: " + tempoNames[tempo];
    feedback.className = "feedback success";
    showReward();
    currentMusicTempo = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 3: Екпін
function checkStress(syllable) {
  const feedback = document.getElementById('g3t3Feedback');
  if (!currentStress) {
    feedback.innerHTML = "Алдымен сөзді тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (syllable === currentStress) {
    feedback.innerHTML = "Дұрыс! Екпін " + syllable + "-ші буында!";
    feedback.className = "feedback success";
    showReward();
    currentStress = 0;
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 4: Тұрмыстық техника
function playRandomAppliance() {
  const apps = ['fridge', 'vacuum', 'washing_machine', 'hair_dryer'];
  const chosen = apps[Math.floor(Math.random() * apps.length)];
  currentAppliance = chosen;

  const audioMap = {
    'fridge': 'fridgeAudio',
    'vacuum': 'vacuumAudio',
    'washing_machine': 'washingMachineAudio',
    'hair_dryer': 'hairDryerAudio'
  };

  const audio = document.getElementById(audioMap[chosen]);
  if (audio) {
    limitAudioDurationG234(audio);
  } else {
    alert("Аудио файл табылмады! sounds/appliances/" + chosen + ".mp3");
  }
}

function checkAppliance(choice) {
  const feedback = document.getElementById('g3t4Feedback');
  if (!currentAppliance) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (choice === 'washing_machine' && currentAppliance === 'washing_machine') choice = 'washing_machine';
  else if (choice === 'hair_dryer' && currentAppliance === 'hair_dryer') choice = 'hair_dryer';

  const appNames = {
    'fridge': 'Тоңазытқыш',
    'vacuum': 'Шаңсорғыш',
    'washing_machine': 'Киім жуғыш',
    'hair_dryer': 'Фен'
  };

  if (choice === currentAppliance) {
    feedback.innerHTML = "Дұрыс! Бұл: " + appNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentAppliance = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 5: Сөздерді тану
function checkWordType(type) {
  const feedback = document.getElementById('g3t5Feedback');
  if (!currentWordType) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const typeNames = { 'familiar': 'Таныс сөз', 'question': 'Сұрақ', 'task': 'Тапсырма' };

  if (type === currentWordType) {
    feedback.innerHTML = "Дұрыс! Бұл: " + typeNames[type];
    feedback.className = "feedback success";
    showReward();
    currentWordType = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 6: Ұлттық әндер
function playRandomNationalSong() {
  const songs = ['kazakh', 'russian', 'english'];
  const chosen = songs[Math.floor(Math.random() * songs.length)];
  currentNationalSong = chosen;

  const audio = new Audio(`sounds/national_songs/${chosen}.mp3`);
  audio.onerror = () => {
    alert("Аудио файл табылмады! sounds/national_songs/" + chosen + ".mp3");
  };
  limitAudioDurationG234(audio);
}

function checkNationalSong(choice) {
  const feedback = document.getElementById('g3t6Feedback');
  if (!currentNationalSong) {
    feedback.innerHTML = "Алдымен әнді тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const songNames = {
    'kazakh': 'Қазақ әні',
    'russian': 'Орыс әні',
    'english': 'Ағылшын әні'
  };

  if (choice === currentNationalSong) {
    feedback.innerHTML = "Дұрыс! Бұл: " + songNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentNationalSong = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ========== 4-СЫНЫП ТАПСЫРМАЛАРЫ ==========

// Глобальные переменные для 4-сынып
let currentStoryAnswer = 0;
let currentTechItem = '';
let currentComplexRhythm = 0;
let currentDirection = '';
let currentHumanSoundG4 = '';

// ТАПСЫРМА 1: Әңгімелерді тыңдау
function checkStoryAnswer(answer) {
  const feedback = document.getElementById('g4t1Feedback');
  if (!currentStoryAnswer) {
    feedback.innerHTML = "Алдымен әңгімені тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (answer === currentStoryAnswer) {
    feedback.innerHTML = "Дұрыс жауап! Керемет!";
    feedback.className = "feedback success";
    showReward();
    currentStoryAnswer = 0;
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 3: Мәтін оқу
let readingRecorder = null, readingRevision = 0, readingPreviewUrl = '', readingHeard = false;
let readingMaterial = null, readingMaterialLine = 0;
function readingElement(id) { return document.getElementById(id); }
function openReadingMaterial() {
  const dialog = readingElement('g4ReadingMaterial');
  if (!readingElement('g4Task3').classList.contains('active') || readingElement('readBtn').disabled || dialog.open) return;
  readingElement('g4ReadingPoem').value = readingMaterial?.lines.join('\n') || '';
  readingElement('g4ReadingMode').value = readingMaterial?.mode || 'lines';
  readingElement('g4ReadingMaterialError').textContent = '';
  dialog.showModal();
  readingElement('g4ReadingPoem').focus();
}
function closeReadingMaterial() {
  const dialog = readingElement('g4ReadingMaterial');
  if (dialog.open) dialog.close();
  readingElement('g4ReadingPoem').value = '';
}
function applyReadingMaterial(event) {
  event.preventDefault();
  if (!readingElement('g4ReadingMaterial').open || !readingElement('g4Task3').classList.contains('active')
    || readingElement('readBtn').disabled) return;
  const mode = readingElement('g4ReadingMode').value;
  const lines = readingElement('g4ReadingPoem').value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2 || lines.length > 8 || lines.some(line => line.length > 60) || !['whole', 'lines'].includes(mode)) {
    readingElement('g4ReadingMaterialError').textContent = readingText(
      '2–8 жол енгізіңіз. Бір жолда 60 таңбадан аспасын.', 'Введите 2–8 строк, не более 60 символов в строке.');
    return;
  }
  stopReading();
  readingMaterial = { lines, mode };
  readingMaterialLine = 0;
  closeReadingMaterial();
  updateReadingMaterial();
  readingElement('readBtn').focus();
}
function updateReadingMaterial() {
  const text = readingElement('g4PoemText');
  const lineMode = readingMaterial?.mode === 'lines';
  readingElement('readingText').hidden = Boolean(readingMaterial);
  text.hidden = !readingMaterial;
  text.textContent = readingMaterial ? (lineMode ? readingMaterial.lines[readingMaterialLine] : readingMaterial.lines.join('\n')) : '';
  readingElement('g4PoemLines').hidden = !lineMode;
  readingElement('g4PoemPosition').textContent = lineMode ? (readingMaterialLine + 1) + ' / ' + readingMaterial.lines.length : '';
  readingElement('g4PoemBack').disabled = !lineMode || readingMaterialLine === 0 || readingElement('readBtn').disabled;
  readingElement('g4PoemNext').disabled = !lineMode || readingMaterialLine === readingMaterial.lines.length - 1 || readingElement('readBtn').disabled;
}
function moveReadingLine(delta) {
  if (!readingElement('g4Task3').classList.contains('active') || readingElement('readBtn').disabled
    || readingMaterial?.mode !== 'lines' || ![-1, 1].includes(delta)) return;
  const next = readingMaterialLine + delta;
  if (next < 0 || next >= readingMaterial.lines.length) return;
  stopReading();
  readingMaterialLine = next;
  updateReadingMaterial();
}
function resetReadingMaterial() {
  if (readingMaterial || readingElement('g4ReadingMaterial').open) {
    closeReadingMaterial();
    readingMaterial = null;
    readingMaterialLine = 0;
    updateReadingMaterial();
  }
}

function readingText(kk, ru) {
  return window.getProfileLang?.() === 'ru' ? ru : kk;
}
function clearReadingSample() {
  const preview = document.getElementById('g4ReadingPreview');
  preview.onended = null; preview.onerror = null;
  preview.pause();
  if (preview.hasAttribute('src')) { preview.removeAttribute('src'); preview.load(); }
  preview.hidden = true;
  if (readingPreviewUrl) URL.revokeObjectURL(readingPreviewUrl);
  readingPreviewUrl = ''; readingHeard = false;
  document.getElementById('g4ReadingConfirmed').disabled = true;
}
async function startReading() {
  const screen = document.getElementById('g4Task3'), start = document.getElementById('readBtn');
  if (!screen.classList.contains('active') || start.disabled) return;
  stopReading();
  const revision = readingRevision, feedback = document.getElementById('g4t3Feedback');
  document.getElementById('g4ReadingOfflineHelp').disabled = true;
  start.disabled = true;
  readingElement('g4MaterialBtn').disabled = true;
  updateReadingMaterial();
  let stream;
  try {
    if (!window.MediaRecorder) throw new Error('Recording unavailable');
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (revision !== readingRevision || !screen.classList.contains('active')) {
      stream.getTracks().forEach(track => track.stop()); return;
    }
    const recorder = new MediaRecorder(stream), chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onerror = () => {
      if (revision !== readingRevision) return;
      stopReading();
      feedback.textContent = readingText('Жазу мүмкін болмады. Қайталап көріңіз.', 'Запись не удалась. Попробуйте ещё раз.');
    };
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      if (revision !== readingRevision || !screen.classList.contains('active')) return;
      readingRecorder = null; start.disabled = false;
      readingElement('g4MaterialBtn').disabled = false;
      updateReadingMaterial();
      document.getElementById('g4ReadingOfflineHelp').disabled = false;
      document.getElementById('stopReadBtn').disabled = true;
      if (!chunks.length) {
        feedback.textContent = readingText('Жазба бос. Қайта жазыңыз.', 'Запись пуста. Попробуйте ещё раз.'); return;
      }
      const preview = document.getElementById('g4ReadingPreview');
      readingPreviewUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      preview.src = readingPreviewUrl; preview.hidden = false;
      preview.onended = () => {
        readingHeard = true; document.getElementById('g4ReadingConfirmed').disabled = false;
      };
      preview.onerror = () => {
        readingHeard = false;
        document.getElementById('g4ReadingConfirmed').disabled = true;
        feedback.textContent = readingText('Жазба ойнатылмады. Қайта жазыңыз.', 'Не удалось воспроизвести запись. Запишите ещё раз.');
      };
      feedback.textContent = readingText('Педагог жазбаны тыңдап, оқылымды бағалайды.', 'Педагог слушает запись и оценивает чтение.');
    };
    readingRecorder = recorder; recorder.start();
    document.getElementById('stopReadBtn').disabled = false;
    feedback.textContent = readingText('Оқуыңыз жазылып жатыр.', 'Идёт запись чтения.');
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    if (revision !== readingRevision) return;
    stopReading();
    feedback.textContent = readingText('Микрофон ашылмады. Рұқсатты тексеріп, қайталаңыз.', 'Не удалось начать запись. Проверьте доступ к микрофону и повторите.');
  }
}
function stopReading(keepSample = false) {
  const recorder = readingRecorder;
  if (keepSample && recorder?.state === 'recording') {
    document.getElementById('stopReadBtn').disabled = true;
    recorder.stop(); return;
  }
  readingRevision++;
  readingRecorder = null;
  if (recorder) {
    if (recorder.state === 'recording') recorder.stop();
    recorder.stream.getTracks().forEach(track => track.stop());
  }
  clearReadingSample();
  document.getElementById('readBtn').disabled = false;
  readingElement('g4MaterialBtn').disabled = false;
  updateReadingMaterial();
  document.getElementById('stopReadBtn').disabled = true;
  document.getElementById('g4ReadingLive').open = false;
  document.getElementById('g4ReadingOfflineHelp').disabled = false;
  document.getElementById('g4t3Feedback').textContent = '';
}
function explainOfflineReading() {
  const panel = document.getElementById('g4ReadingLive');
  const button = document.getElementById('g4ReadingOfflineHelp');
  if (!panel.open || button.disabled || !document.getElementById('g4Task3').classList.contains('active')) return;
  // This public control only explains the offline path; it cannot verify a teacher.
  document.getElementById('g4t3Feedback').textContent = readingText(
    'Оқылымды педагог қолданбадан тыс бағалайды. Қолданба бұл оқылымды растамайды және ұпай қоспайды.',
    'Педагог оценивает чтение вне приложения. Приложение не подтверждает этот результат и не начисляет баллы.');
}

document.addEventListener('DOMContentLoaded', () => {
  const screen = readingElement('g4Task3');
  if (!screen) return;
  readingElement('g4ReadingMaterialForm').addEventListener('submit', applyReadingMaterial);
  readingElement('g4ReadingMaterial').addEventListener('close', () => { readingElement('g4ReadingPoem').value = ''; });
  new MutationObserver(() => {
    if (!screen.classList.contains('active')) resetReadingMaterial();
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', resetReadingMaterial);
  const labels = [
    ['g4MaterialBtn', 'Өлең қосу', 'Добавить стихотворение'],
    ['g4PoemBack', 'Алдыңғы жол', 'Предыдущая строка'],
    ['g4PoemNext', 'Келесі жол', 'Следующая строка'],
    ['g4ReadingMaterialTitle', 'Өлең оқу', 'Чтение стихотворения'],
    ['g4ReadingMaterialHint', 'Педагог таңдаған қысқа өлеңді енгізіңіз. Мәтін тек осы экранда қалады.',
      'Введите короткое стихотворение, выбранное педагогом. Текст останется только на этом экране.'],
    ['g4ReadingPoemLabel', 'Өлең жолдары', 'Строки стихотворения'],
    ['g4ReadingModeLabel', 'Оқу тәсілі', 'Режим чтения'],
    ['g4ReadingModeLines', 'Жол-жолымен', 'По строкам'],
    ['g4ReadingModeWhole', 'Бүтін өлең', 'Целиком'],
    ['g4ReadingMaterialApply', 'Өлеңді ашу', 'Открыть стихотворение'],
    ['g4ReadingMaterialCancel', 'Бас тарту', 'Отмена'],
    ['g4ReadingLiveSummary', 'Микрофонсыз оқу', 'Чтение без микрофона'],
    ['g4ReadingLiveHint', 'Мәтінді педагогке дауыстап оқыңыз. Бұл жол микрофонды қажет етпейді.',
      'Прочитайте текст вслух педагогу. Для этого микрофон не нужен.'],
    ['g4ReadingOfflineHelp', 'Жазбасыз бағалау туралы', 'Как проходит оценка без записи'],
  ];
  function update() {
    for (const [id, kk, ru] of labels) {
      const node = document.getElementById(id);
      if (node) node.textContent = readingText(kk, ru);
    }
  }
  update();
  window.addEventListener('profile-language-change', update);
});

function confirmReading() {
  const button = document.getElementById('g4ReadingConfirmed');
  if (!readingHeard || !readingPreviewUrl || button.disabled || !document.getElementById('g4Task3').classList.contains('active')) return;
  readingHeard = false;
  document.getElementById('g4ReadingPreview').onended = null;
  button.disabled = true;
  document.getElementById('g4ReadingOfflineHelp').disabled = true;
  document.getElementById('g4t3Feedback').textContent = readingText('✓ Оқылымды педагог растады.', '✓ Педагог подтвердил чтение.');
  showReward();
}

// ТАПСЫРМА 4: Техника дыбыстары
function checkTech(choice) {
  const feedback = document.getElementById('g4t4Feedback');
  if (!currentTechItem) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const techNames = { 'tractor': 'Трактор', 'saw': 'Ара', 'sewing': 'Тігін машинасы' };

  if (choice === currentTechItem) {
    feedback.innerHTML = "Дұрыс! Бұл: " + techNames[choice];
    feedback.className = "feedback success";
    showReward();
    currentTechItem = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 5: Күрделі ырғақ
function checkComplexRhythm(count) {
  const feedback = document.getElementById('g4t5Feedback');
  if (!currentComplexRhythm) {
    feedback.innerHTML = "Алдымен ырғақты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  if (count === currentComplexRhythm) {
    feedback.innerHTML = "Дұрыс! " + count + " соққы!";
    feedback.className = "feedback success";
    showReward();
    currentComplexRhythm = 0;
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 6: Дыбыс бағыты
function checkDirection(direction) {
  const feedback = document.getElementById('g4t6Feedback');
  if (!currentDirection) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const dirNames = { 'left': 'Сол жақтан', 'right': 'Оң жақтан', 'front': 'Алдынан', 'back': 'Артынан' };

  if (direction === currentDirection) {
    feedback.innerHTML = "Дұрыс! Дыбыс " + dirNames[direction] + " шықты!";
    feedback.className = "feedback success";
    showReward();
    currentDirection = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ТАПСЫРМА 7: Адам эмоциясы мен дыбыстары
function playRandomHumanSoundG4() {
  const sounds = ['laugh', 'cry', 'cough', 'sneeze'];
  const chosen = sounds[Math.floor(Math.random() * sounds.length)];
  currentHumanSoundG4 = chosen;
  // Use HTML entity or standard play
  new Audio(`sounds/human_complex/${chosen}.mp3`).play().catch(() => {
    alert(`Аудио файл табылмады! sounds/human_complex/${chosen}.mp3`);
  });
}

function checkHumanSoundG4(type) {
  const feedback = document.getElementById('g4t7Feedback');
  if (!currentHumanSoundG4) {
    feedback.innerHTML = "Алдымен дыбысты тыңдаңыз! 🔊";
    feedback.className = "feedback";
    return;
  }

  const soundNames = { 'laugh': 'Күлкі', 'cry': 'Жылау', 'cough': 'Жөтелу', 'sneeze': 'Түшкіру' };

  if (type === currentHumanSoundG4) {
    feedback.innerHTML = "Дұрыс! Бұл: " + soundNames[type];
    feedback.className = "feedback success";
    showReward();
    currentHumanSoundG4 = '';
  } else {
    feedback.innerHTML = "Қате";
    feedback.className = "feedback error";
    playError();
  }
}

// ========== ЖАЛПЫ ФУНКЦИЯ - ДЫБЫС ОЙНАТУ ==========
function playSound(type) {
  let audioPath = '';

  // 1-СЫНЫП
  if (type === 'soundFrequency') {
    const frequencies = ['high', 'mid'];
    const freq = frequencies[Math.floor(Math.random() * frequencies.length)];
    currentFrequency = freq;
    if (freq === 'high') audioPath = 'sounds/voice frequency/baby high.mp3';
    else if (freq === 'mid') audioPath = 'sounds/voice frequency/woman mid.mp3';
  }

  // 2-СЫНЫП
  else if (type === 'vehicle') {
    const vehicles = ['car', 'plane', 'train', 'moto'];
    const chosen = vehicles[Math.floor(Math.random() * vehicles.length)];
    currentVehicle = chosen;
    console.log('Vehicle sound selected:', chosen);
    console.log('currentVehicle set to:', currentVehicle);
    audioPath = `sounds/transport/${chosen}.mp3`;
  }
  else if (type === 'syllable') {
    const counts = [1, 2, 3, 4];
    const count = counts[Math.floor(Math.random() * counts.length)];
    currentSyllableCount = count;
    audioPath = `sounds/syllables/word_${count}.mp3`;
  }
  else if (type === 'letter') {
    const letters = ['с', 'ш', 'з', 'ж'];
    const letterCode = letters[Math.floor(Math.random() * letters.length)];
    const letterMap = { 'с': 'С', 'ш': 'Ш', 'з': 'З', 'ж': 'Ж' };
    currentLetter = letterMap[letterCode];
    // Play Alippe letter sound, fallback to letters folder
    const alippePath = `sounds/Alippe/Alippe_${letterCode}.mp3`;
    const fallbackPath = `sounds/letters/letter_${letterCode}.mp3`;
    const audio = new Audio(alippePath);
    audio.play().catch(() => {
      new Audio(fallbackPath).play().catch(() => { });
    });
    return; // Already handled playback
  }
  else if (type === 'math') {
    const terms = ['plus', 'minus', 'more', 'less'];
    const term = terms[Math.floor(Math.random() * terms.length)];
    currentMathAnswer = term;
    audioPath = `sounds/math/${term}.mp3`;
  }
  // 3-СЫНЫП
  else if (type === 'music') {
    const tempos = ['fast', 'medium', 'slow'];
    const tempo = tempos[Math.floor(Math.random() * tempos.length)];
    currentMusicTempo = tempo;
    audioPath = `sounds/music_tempo/${tempo}.mp3`;
  }
  else if (type === 'stress') {
    const syllables = [1, 2, 3];
    const syl = syllables[Math.floor(Math.random() * syllables.length)];
    currentStress = syl;
    audioPath = `sounds/ekpin/${syl}buin.mp3`;
  }
  else if (type === 'wordType') {
    const types = ['familiar', 'question', 'task'];
    const wordType = types[Math.floor(Math.random() * types.length)];
    currentWordType = wordType;
    const wordFileMap = { 'familiar': 'tanis', 'question': 'question', 'task': 'task' };
    audioPath = `sounds/wword/${wordFileMap[wordType]}.mp3`;
  }
  else if (type === 'appliance') {
    playRandomAppliance();
    return;
  }
  else if (type === 'nationalSong') {
    playRandomNationalSong();
    return;
  }

  // 4-СЫНЫП
  else if (type === 'story') {
    const storyNum = Math.floor(Math.random() * 3) + 1;
    currentStoryAnswer = storyNum;
    audioPath = `sounds/stories/story_${storyNum}.mp3`;
    const q = document.getElementById('storyQuestion');
    if (q) q.innerText = "Әңгіме #" + storyNum + " тыңдалуда...";
  }
  else if (type === 'tech') {
    const items = ['tractor', 'saw', 'sewing'];
    const item = items[Math.floor(Math.random() * items.length)];
    currentTechItem = item;
    audioPath = `sounds/technical/${item === 'sewing' ? 'sewing_machine' : item}.mp3`;
  }
  else if (type === 'complexRhythm') {
    const counts = [5, 6, 7];
    const count = counts[Math.floor(Math.random() * counts.length)];
    currentComplexRhythm = count;
    const rhythmFileMap = { 5: '5 хлопков', 6: '6 хлопок', 7: '7 хлопков' };
    audioPath = `sounds/igrak/${rhythmFileMap[count]}.mp3`;
  }
  else if (type === 'direction') {
    // Use 3D spatial audio instead of mp3 files
    playDirectionSound();
    return;
  }

  if (audioPath) {
    const audio = new Audio(audioPath);
    if (typeof trackAudio === 'function') trackAudio(audio);
    console.log('Playing:', audioPath);

    audio.addEventListener('error', () => {
      console.error("Audio not found:", audioPath);
    });

    limitAudioDurationG234(audio);
  }
}

// ========== NEW INTERFACE LOGIC & RANDOMIZATION (REPAIRED) ==========

// 1. Radial Main Menu Logic
function toggleMainMenu() {
  const menu = document.getElementById('mainRadialMenu');
  if (menu) {
    if (menu.classList.contains('active')) {
      menu.classList.remove('active');
    } else {
      menu.classList.add('active');
    }
  }
}

// 2. Randomization History (For "No Repeat > 2 times")
const audioHistory = {
  animals: [],
  nature: [],
  human: [],
  instruments: [],
  vehicles: [],
  appliances: []
};

function getNextRandom(list, historyKey) {
  const history = audioHistory[historyKey] || [];
  const lastTwo = history.slice(-2);
  const available = list.filter(item => !lastTwo.includes(item));
  const pool = available.length > 0 ? available : list;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  history.push(chosen);
  if (history.length > 5) history.shift();
  audioHistory[historyKey] = history;

  return chosen;
}

// Overrides for Random Functions (Grade 0)

// Grade 0 Task 4: Animals
window.playRandomAnimal = function () {
  const animals = ['horse', 'cow', 'sheep'];
  const chosen = getNextRandom(animals, 'animals');

  // Set global variable
  currentSoundTarget = chosen;

  const audio = document.getElementById(chosen + 'Audio');
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => console.log('Audio play error:', e));
  } else {
    console.error('Audio element not found:', chosen + 'Audio');
  }
};

// Grade 0 Task 6: Nature
window.playRandomNature = function () {
  const nature = ['bird', 'water', 'wind'];
  const chosen = getNextRandom(nature, 'nature');

  // Set global variable
  currentSoundTarget = chosen;

  const audio = document.getElementById(chosen + 'Audio');
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => console.log('Audio play error:', e));
  } else {
    console.error('Audio element not found:', chosen + 'Audio');
  }
};

// Grade 0 Task 3: Instruments
window.playInstrumentSound = function () {
  const instruments = ['drum', 'guitar', 'dombra'];
  const chosen = getNextRandom(instruments, 'instruments');

  // Set global variable
  currentSoundTarget = chosen;

  const audio = document.getElementById(chosen + 'Audio');
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => console.log('Audio play error:', e));
  } else {
    console.error('Audio element not found:', chosen + 'Audio');
  }
};

// Grade 0 Task 8: Vehicles
window.playRandomVehicle = function () {
  const vehicles = ['car', 'plane', 'train', 'motorcycle'];
  const chosen = getNextRandom(vehicles, 'vehicles');
  // Usually checkVehicle0 uses 'correctAnswer' or 'currentVehicle'?
  // In `script.js`, it likely uses `correctAnswer`.
  if (typeof correctAnswer !== 'undefined') correctAnswer = chosen;

  // Note: 'motorcycle' vs 'moto' mismatch might exist.
  // We use the ID `motorcycleAudio` if exists.
  let audio = document.getElementById(chosen + 'Audio');
  if (!audio && chosen === 'motorcycle') audio = document.getElementById('motoAudio');
  if (audio) {
    audio.currentTime = 0;
    audio.play();
  }
};

// 3. VOICE TASK (Дауыс созу) - New Bubble Logic
let voiceState = 'idle';
// Kazakh letters for bubbles
let voiceLetters = ['А', 'Ә', 'Б', 'В', 'Г', 'Ғ', 'Д', 'Е'];
let selectedVoiceLetter = '';

function initVoiceGame() {
  voiceState = 'idle';
  const container = document.getElementById('voiceGameContainer');
  const centerBtn = document.getElementById('voiceCenterBtn');
  const trainContainer = document.getElementById('voiceTrainContainer');
  const feedback = document.getElementById('voiceFeedback');

  if (trainContainer) trainContainer.style.display = 'none';
  if (container) container.classList.remove('hidden', 'expanded');
  if (feedback) feedback.innerText = '';

  if (container) {
    const oldBubbles = container.querySelectorAll('.small-bubble');
    oldBubbles.forEach(b => b.remove());
  }

  if (centerBtn) {
    centerBtn.innerText = "Дауыс созу";
    centerBtn.style.fontSize = "22px";
    centerBtn.style.background = "linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)";
  }
}

function handleVoiceCenterClick() {
  const container = document.getElementById('voiceGameContainer');
  const centerBtn = document.getElementById('voiceCenterBtn');


  if (voiceState === 'idle') {
    generateVoiceBubbles();
    void container.offsetWidth; // force reflow
    setTimeout(() => {
      container.classList.add('expanded');
      positionBubblesExpanded();
    }, 50);
    voiceState = 'expanded';

  } else if (voiceState === 'expanded') {
    container.classList.remove('expanded');
    positionBubblesCenter();
    setTimeout(() => {
      const bubbles = container.querySelectorAll('.small-bubble');
      bubbles.forEach(b => b.remove());
      voiceState = 'idle';
    }, 600);

  } else if (voiceState === 'selected') {
    startVoicePractice();
  }
}

function generateVoiceBubbles() {
  const container = document.getElementById('voiceGameContainer');
  const allLetters = ['А', 'Ә', 'Б', 'В', 'Г', 'Ғ', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Қ', 'Л', 'М', 'Н', 'О', 'Ө', 'П', 'Р', 'С', 'Т', 'У', 'Ұ', 'Ү', 'Ш', 'Ы', 'І'];
  const chosen = [];
  while (chosen.length < 8) {
    const r = allLetters[Math.floor(Math.random() * allLetters.length)];
    if (!chosen.includes(r)) chosen.push(r);
  }

  chosen.forEach((letter, i) => {
    const b = document.createElement('div');
    b.className = 'small-bubble';
    b.innerText = letter;
    b.style.left = '50%';
    b.style.top = '50%';
    b.onclick = (e) => {
      e.stopPropagation();
      selectVoiceLetter(letter);
    };
    container.appendChild(b);
  });
}

function positionBubblesExpanded() {
  const bubbles = document.querySelectorAll('.voice-bubble-container .small-bubble');
  const count = bubbles.length;
  const radius = 180;
  bubbles.forEach((b, i) => {
    const angle = (i * (360 / count)) * (Math.PI / 180);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    b.style.left = `calc(50% + ${x}px)`;
    b.style.top = `calc(50% + ${y}px)`;
    b.style.transform = 'translate(-50%, -50%) scale(1)';
  });
}

function positionBubblesCenter() {
  const bubbles = document.querySelectorAll('.voice-bubble-container .small-bubble');
  bubbles.forEach(b => {
    b.style.left = '50%';
    b.style.top = '50%';
    b.style.transform = 'translate(-50%, -50%) scale(0)';
  });
}

function selectVoiceLetter(letter) {
  selectedVoiceLetter = letter;
  const centerBtn = document.getElementById('voiceCenterBtn');
  centerBtn.innerText = "Таңдау";
  centerBtn.style.fontSize = "32px";
  centerBtn.style.background = "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)";

  // Attempt to play letter sound
  const audio = new Audio(`sounds/letters/letter_${letter}.mp3`);
  audio.play().catch(e => { });

  voiceState = 'selected';
}

function startVoicePractice() {
  const feedback = document.getElementById('voiceFeedback');
  const container = document.getElementById('voiceGameContainer');
  const trainContainer = document.getElementById('voiceTrainContainer');
  const progressBar = document.getElementById('voiceProgressBar');

  // Reset progress bar
  if (progressBar) {
    progressBar.style.width = '0%';
    progressBar.innerText = '0%';
  }

  // Hide bubbles first
  const bubbles = container.querySelectorAll('.small-bubble');
  bubbles.forEach(b => {
    b.style.opacity = '0';
    b.style.transform = 'translate(-50%, -50%) scale(0)';
  });

  // Hide center button
  const centerBtn = document.getElementById('voiceCenterBtn');
  if (centerBtn) centerBtn.style.display = 'none';

  // Show train container after bubbles disappear
  setTimeout(() => {
    container.style.display = 'none';
    trainContainer.style.display = 'block';

    feedback.innerText = `Микрофонға ұзақ "${selectedVoiceLetter}-${selectedVoiceLetter}..." деп созып айтыңыз!`;
    feedback.className = 'feedback';

    const train = document.getElementById('trainIcon');
    if (train) train.style.transform = 'rotate(90deg)';

    // Try to use microphone for real detection
    startMicrophoneDetection(train, feedback);
  }, 600);
}

async function startMicrophoneDetection(train, feedback) {
  const progressBar = document.getElementById('voiceProgressBar');

  console.log('Starting microphone detection...');

  try {
    console.log('Requesting microphone access...');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    console.log('Microphone access granted!');

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);
    analyser.fftSize = 256;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let progress = 0;
    let isActive = true;

    console.log('Starting audio analysis...');

    function analyze() {
      if (!isActive || progress >= 100) {
        console.log('Stopping microphone, progress:', progress);
        audioContext.close();
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      requestAnimationFrame(analyze);
      analyser.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      let average = sum / bufferLength;

      // Log audio level periodically
      if (Math.random() < 0.1) { // 10% of the time
        console.log('Audio level:', average);
      }

      // Only progress if sound detected (threshold > 30)
      if (average > 30) {
        progress += 0.8;
        if (progress > 100) progress = 100;

        // Update progress bar
        if (progressBar) {
          progressBar.style.width = progress + '%';
          progressBar.innerText = Math.floor(progress) + '%';
        }

        if (progress >= 100) {
          isActive = false;
          feedback.innerText = "Пойыз жүріп кетеді! Тамаша! 🎉";
          feedback.className = "feedback success";
          if (typeof playSuccess === 'function') playSuccess();

          setTimeout(() => {
            const container = document.getElementById('voiceGameContainer');
            const trainContainer = document.getElementById('voiceTrainContainer');
            container.style.display = 'block';
            trainContainer.style.display = 'none';
            const centerBtn = document.getElementById('voiceCenterBtn');
            if (centerBtn) centerBtn.style.display = 'flex';
            initVoiceGame();
          }, 3000);
        }
      }
    }
    analyze();

  } catch (err) {
    console.error('Microphone access denied or error:', err);
    feedback.innerText = "Микрофон қосылмады. Рұқсат беріңіз немесе браузер параметрлерін тексеріңіз.";
    feedback.className = "feedback error";

    // Show error for 3 seconds then go back
    setTimeout(() => {
      const container = document.getElementById('voiceGameContainer');
      const trainContainer = document.getElementById('voiceTrainContainer');
      container.style.display = 'block';
      trainContainer.style.display = 'none';
      const centerBtn = document.getElementById('voiceCenterBtn');
      if (centerBtn) centerBtn.style.display = 'flex';
      initVoiceGame();
    }, 3000);
  }
}

// Init observer
document.addEventListener('DOMContentLoaded', () => {
  const screen = document.getElementById('g0Task2');
  if (screen) {
    let wasActive = screen.classList.contains('active');
    const observer = new MutationObserver(() => {
      const isActive = screen.classList.contains('active');
      const entered = isActive && !wasActive;
      wasActive = isActive;
      // Transition classes can change after the learner has already opened the menu.
      if (entered) toggleMainMenu();
    });
    observer.observe(screen, { attributes: true, attributeFilter: ['class'] });
  }
});


// ========== ӘЛІППЕ (ALIPPE) LOGIC ==========
function initAlippe() {
  const alippeGrid = document.getElementById("alippeGrid");
  if (!alippeGrid) return;

  alippeGrid.innerHTML = ""; // Clear existing

  // Full Kazakh Alphabet
  const alphabet = ["А", "Ә", "Б", "В", "Г", "Ғ", "Д", "Е", "Ё", "Ж", "З", "И", "Й", "К", "Қ", "Л", "М", "Н", "Ң", "О", "Ө", "П", "Р", "С", "Т", "У", "Ұ", "Ү", "Ф", "Х", "Һ", "Ц", "Ч", "Ш", "Щ", "Ы", "І", "Э", "Ю", "Я"];

  alphabet.forEach(letter => {
    const item = document.createElement("div");
    item.className = "alippe-item";
    item.textContent = letter;

    item.onclick = () => {
      playAlippeSound(letter);
    };

    alippeGrid.appendChild(item);
  });
}

function playAlippeSound(letter) {
  const letterLower = letter.toLowerCase();
  // New path: sounds/Alippe/Alippe_x.mp3
  const path = `sounds/Alippe/Alippe_${letterLower}.mp3`;

  const audio = new Audio(path);
  audio.play().catch(e => {
    console.warn("Alippe primary audio failed:", path);
    // Fallback to old path just in case
    const oldPath = `sounds/letters/letter_${letterLower}.mp3`;
    new Audio(oldPath).play().catch(() => { });
  });
}



// Separate Observer for Alippe init to ensure it runs
document.addEventListener("DOMContentLoaded", () => {
  const taskScreen = document.getElementById("g0Task2");
  if (taskScreen) {
    const observer = new MutationObserver(() => {
      if (taskScreen.classList.contains("active")) {
        // Initialize Alippe
        if (typeof initAlippe === "function") {
          initAlippe();
        }
      }
    });
    observer.observe(taskScreen, { attributes: true, attributeFilter: ["class"] });
  }
});



// ========== UNIVERSAL ALIPPE LOGIC (OVERRIDES PREVIOUS) ==========
function initAlippe() {
  const grids = document.querySelectorAll(".alippe-grid");
  if (grids.length === 0) return;

  // New Mappings with Icons and Words
  const alippeData = [
    { letter: "А", word: "Алма", icon: "🍎" },
    { letter: "Ә", word: "Әтеш", icon: "🐓" },
    { letter: "Б", word: "Бақа", icon: "🐸" },
    { letter: "В", word: "Вагон", icon: "🚃" },
    { letter: "Г", word: "Гүл", icon: "🌺" },
    { letter: "Ғ", word: "Ғарыш", icon: "🚀" },
    { letter: "Д", word: "Доп", icon: "⚽" },
    { letter: "Е", word: "Есік", icon: "🚪" },
    { letter: "Ё", word: "Шахтёр", icon: "👷" },
    { letter: "Ж", word: "Жүзім", icon: "🍇" },
    { letter: "З", word: "Зебра", icon: "🦓" },
    { letter: "И", word: "Ит", icon: "🐕" },
    { letter: "Й", word: "Ай", icon: "🌙" },
    { letter: "К", word: "Күн", icon: "☀️" },
    { letter: "Қ", word: "Қоян", icon: "🐇" },
    { letter: "Л", word: "Лақ", icon: "🐐" },
    { letter: "М", word: "Мысық", icon: "🐱" },
    { letter: "Н", word: "Нан", icon: "🍞" },
    { letter: "Ң", word: "Қоңыз", icon: "🪲" },
    { letter: "О", word: "Орындық", icon: "🪑" },
    { letter: "Ө", word: "Өрік", icon: "🍑" },
    { letter: "П", word: "Піл", icon: "🐘" },
    { letter: "Р", word: "Робот", icon: "🤖" },
    { letter: "С", word: "Сәбіз", icon: "🥕" },
    { letter: "Т", word: "Тышқан", icon: "🐁" },
    { letter: "У", word: "Аққу", icon: "🦢" },
    { letter: "Ұ", word: "Ұшақ", icon: "✈️" },
    { letter: "Ү", word: "Үкі", icon: "🦉" },
    { letter: "Ф", word: "Фонтан", icon: "⛲" },
    { letter: "Х", word: "Алхоры", icon: "🫐" },
    { letter: "Һ", word: "Айдаһар", icon: "🐉" },
    { letter: "Ц", word: "Цирк", icon: "🎪" },
    { letter: "Ч", word: "Чемодан", icon: "🧳" },
    { letter: "Ш", word: "Шар", icon: "🎈" },
    { letter: "Щ", word: "Щетка", icon: "🪥" },
    { letter: "Ъ", word: "Объектив", icon: "📷" },
    { letter: "Ы", word: "Ыдыс", icon: "🥣" },
    { letter: "І", word: "Ірімшік", icon: "🧀" },
    { letter: "Ь", word: "Апельсин", icon: "🍊" },
    { letter: "Э", word: "Экскаватор", icon: "🏗️" },
    { letter: "Ю", word: "Аю", icon: "🐻" },
    { letter: "Я", word: "Қияр", icon: "🥒" }
  ];

  grids.forEach(grid => {
    // Force clean init
    // if (grid.children.length > 0) return; // REMOVED to insure update

    grid.innerHTML = "";

    alippeData.forEach(itemData => {
      const item = document.createElement("div");
      item.className = "alippe-item";

      // Inline styles for vertical layout (Minimalistic)
      item.style.display = "flex";
      item.style.flexDirection = "column";
      item.style.alignItems = "center";
      item.style.justifyContent = "center";
      item.style.padding = "10px";
      item.style.gap = "5px";

      // Content
      const iconDiv = document.createElement("div");
      iconDiv.textContent = itemData.icon;
      iconDiv.style.fontSize = "32px";
      iconDiv.style.lineHeight = "1";

      const letterDiv = document.createElement("div");
      letterDiv.textContent = itemData.letter;
      letterDiv.style.fontSize = "24px";
      letterDiv.style.fontWeight = "bold";
      letterDiv.style.color = "#28a745"; // Match theme color

      const wordDiv = document.createElement("div");
      wordDiv.textContent = itemData.word;
      wordDiv.style.fontSize = "12px";
      wordDiv.style.color = "#555";
      wordDiv.style.marginTop = "2px";

      item.appendChild(iconDiv);
      item.appendChild(letterDiv);
      item.appendChild(wordDiv);

      item.onclick = () => {
        playAlippeSound(itemData.letter);

        // Visual click feedback
        item.style.transform = "scale(0.95)";
        setTimeout(() => item.style.transform = "scale(1)", 150);
      };

      grid.appendChild(item);
    });
  });
}

// Universal Observer for Alippe Screens
document.addEventListener("DOMContentLoaded", () => {
  const alippeScreens = ["g0Task2", "g1TaskLetters"];

  alippeScreens.forEach(screenId => {
    const screen = document.getElementById(screenId);
    if (screen) {
      const observer = new MutationObserver(() => {
        if (screen.classList.contains("active")) {
          // Initialize Alippe when screen active
          if (typeof initAlippe === "function") {
            initAlippe();
          }
        }
      });
      observer.observe(screen, { attributes: true, attributeFilter: ["class"] });
    }
  });
});



// ==========================================
// FIXES AND UPDATES (Added dynamically)
// ==========================================

// 1. Fix Nature Random
window.playRandomNature = function () {
  const nature = ['bird', 'water', 'wind'];
  const chosen = nature[Math.floor(Math.random() * nature.length)];
  currentSoundTarget = chosen;

  const audio = document.getElementById(chosen + 'Audio');
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => { });
  } else {
    new Audio(`sounds/nature/${chosen}.mp3`).play().catch(e => { });
  }
};

// 2. Voice Game Fixes
var globalVoiceContext = null;
var globalVoiceStream = null;
var globalVoiceActive = false;

window.stopVoiceGame = function () {
  globalVoiceActive = false;
  if (globalVoiceContext) {
    globalVoiceContext.close().catch(e => { });
    globalVoiceContext = null;
  }
  if (globalVoiceStream) {
    globalVoiceStream.getTracks().forEach(track => track.stop());
    globalVoiceStream = null;
  }
  console.log("Voice game stopped");
};

// Override startVoicePractice to use global context logic
// const originalStartVoicePractice = window.startVoicePractice; // Backup slightly useless if we override completely

window.startVoicePractice = function () {
  const feedback = document.getElementById('voiceFeedback');
  const container = document.getElementById('voiceGameContainer');
  const trainContainer = document.getElementById('voiceTrainContainer');
  const progressBar = document.getElementById('voiceProgressBar');

  // Reset progress bar
  if (progressBar) {
    progressBar.style.width = '0%';
    progressBar.innerText = '0%';
  }

  // Hide bubbles first
  const bubbles = container.querySelectorAll('.small-bubble');
  bubbles.forEach(b => {
    b.style.opacity = '0';
    b.style.transform = 'translate(-50%, -50%) scale(0)';
  });

  // Hide center button
  const centerBtn = document.getElementById('voiceCenterBtn');
  if (centerBtn) centerBtn.style.display = 'none';

  // Show train container after bubbles disappear
  setTimeout(() => {
    container.style.display = 'none';
    trainContainer.style.display = 'block';

    feedback.innerText = `Микрофонға ұзақ "${selectedVoiceLetter}-${selectedVoiceLetter}..." деп созып айтыңыз!`;
    feedback.className = 'feedback';

    const train = document.getElementById('trainIcon');
    if (train) train.style.transform = 'scaleX(-1)'; // Face right

    // Try to use microphone for real detection using NEW function
    startMicrophoneDetectionGlobal(train, feedback);
  }, 600);
};

// New detection function using globals
async function startMicrophoneDetectionGlobal(train, feedback) {
  const progressBar = document.getElementById('voiceProgressBar');
  console.log('Starting microphone detection (Global)...');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    globalVoiceStream = stream;

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    globalVoiceContext = audioContext;

    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);
    analyser.fftSize = 256;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let progress = 0;
    globalVoiceActive = true;

    function analyze() {
      if (!globalVoiceActive || progress >= 100) {
        return;
      }

      requestAnimationFrame(analyze);
      analyser.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      let average = sum / bufferLength;

      if (average > 25) {
        progress += 0.5;
        if (progress > 100) progress = 100;

        if (progressBar) {
          progressBar.style.width = progress + '%';
          progressBar.innerText = Math.floor(progress) + '%';
        }

        if (progress >= 100) {
          globalVoiceActive = false;
          feedback.innerText = "Пойыз жүріп кетеді! Тамаша! ";
          feedback.className = "feedback success";
          showReward();

          stopVoiceGame();

          setTimeout(() => {
            const container = document.getElementById('voiceGameContainer');
            const trainContainer = document.getElementById('voiceTrainContainer');
            container.style.display = 'block';
            trainContainer.style.display = 'none';
            const centerBtn = document.getElementById('voiceCenterBtn');
            if (centerBtn) centerBtn.style.display = 'flex';

            // Reset game
            if (window.initVoiceGame) window.initVoiceGame();
            if (typeof initAlippe === 'function') initAlippe();
          }, 3000);
        }
      }
    }
    analyze();

  } catch (err) {
    console.error('Microphone error:', err);
    feedback.innerText = "Микрофон қосылмады.";
    feedback.className = "feedback error";

    setTimeout(() => {
      stopVoiceGame();
      if (window.initVoiceGame) window.initVoiceGame();
    }, 3000);
  }
}



// ==========================================
// FIXES AND UPDATES (Added dynamically)
// ==========================================

// 1. Fix Nature Random
window.playRandomNature = function () {
  const nature = ['bird', 'water', 'wind'];
  const chosen = nature[Math.floor(Math.random() * nature.length)];
  currentSoundTarget = chosen;

  const audio = document.getElementById(chosen + 'Audio');
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => { });
  } else {
    new Audio(`sounds/nature/${chosen}.mp3`).play().catch(e => { });
  }
};

// 2. Voice Game Fixes
var globalVoiceContext = null;
var globalVoiceStream = null;
var globalVoiceActive = false;

window.stopVoiceGame = function () {
  globalVoiceActive = false;
  if (globalVoiceContext) {
    globalVoiceContext.close().catch(e => { });
    globalVoiceContext = null;
  }
  if (globalVoiceStream) {
    globalVoiceStream.getTracks().forEach(track => track.stop());
    globalVoiceStream = null;
  }
  console.log("Voice game stopped");
};

// Override startVoicePractice to use global context logic
// const originalStartVoicePractice = window.startVoicePractice; // Backup slightly useless if we override completely

window.startVoicePractice = function () {
  const feedback = document.getElementById('voiceFeedback');
  const container = document.getElementById('voiceGameContainer');
  const trainContainer = document.getElementById('voiceTrainContainer');
  const progressBar = document.getElementById('voiceProgressBar');

  // Reset progress bar
  if (progressBar) {
    progressBar.style.width = '0%';
    progressBar.innerText = '0%';
  }

  // Hide bubbles first
  const bubbles = container.querySelectorAll('.small-bubble');
  bubbles.forEach(b => {
    b.style.opacity = '0';
    b.style.transform = 'translate(-50%, -50%) scale(0)';
  });

  // Hide center button
  const centerBtn = document.getElementById('voiceCenterBtn');
  if (centerBtn) centerBtn.style.display = 'none';

  // Show train container after bubbles disappear
  setTimeout(() => {
    container.style.display = 'none';
    trainContainer.style.display = 'block';

    feedback.innerText = `Микрофонға ұзақ "${selectedVoiceLetter}-${selectedVoiceLetter}..." деп созып айтыңыз!`;
    feedback.className = 'feedback';

    const train = document.getElementById('trainIcon');
    if (train) train.style.transform = 'scaleX(-1)'; // Face right

    // Try to use microphone for real detection using NEW function
    startMicrophoneDetectionGlobal(train, feedback);
  }, 600);
};

// 3. Alippe Logic (Restored)
window.initAlippe = function () {
  const grids = document.querySelectorAll(".alippe-grid");
  if (grids.length === 0) return;
  const alphabet = ["А", "Ә", "Б", "В", "Г", "Ғ", "Д", "Е", "Ё", "Ж", "З", "И", "Й", "К", "Қ", "Л", "М", "Н", "Ң", "О", "Ө", "П", "Р", "С", "Т", "У", "Ұ", "Ү", "Ф", "Х", "Һ", "Ц", "Ч", "Ш", "Щ", "Ы", "І", "Э", "Ю", "Я"];

  grids.forEach(grid => {
    if (grid.children.length > 0) return;
    grid.innerHTML = "";
    alphabet.forEach(letter => {
      const item = document.createElement("div");
      item.className = "alippe-item";
      item.textContent = letter;
      item.onclick = () => { playAlippeSound(letter); };
      grid.appendChild(item);
    });
  });
};

window.playAlippeSound = function (letter) {
  const letterLower = letter.toLowerCase();
  const audioPaths = [
    `sounds/letters/letter_${letterLower}.mp3`,
    `sounds/letters/letter_${letter}.mp3`,
    `sounds/letters/${letterLower}.mp3`
  ];
  let attemptIndex = 0;
  function tryNext() {
    if (attemptIndex >= audioPaths.length) return;
    const audio = new Audio(audioPaths[attemptIndex]);
    audio.play().catch(() => {
      attemptIndex++;
      tryNext();
    });
  }
  tryNext();
};



// ==========================================
// VAD IMPLEMENTATION (V3 - Final)
// ==========================================

var globalVADInstance = null;

window.stopVoiceGame = function () {
  globalVoiceActive = false;
  if (globalVADInstance) {
    try { globalVADInstance.pause(); } catch (e) { }
    globalVADInstance = null;
  }
  // Fallback cleanup
  if (globalVoiceContext) {
    try { globalVoiceContext.close(); } catch (e) { }
    globalVoiceContext = null;
  }
  if (globalVoiceStream) {
    try { globalVoiceStream.getTracks().forEach(track => track.stop()); } catch (e) { }
    globalVoiceStream = null;
  }
};

window.startMicrophoneDetectionGlobal = async function (train, feedback) {
  const progressBar = document.getElementById('voiceProgressBar');
  console.log('Starting microphone detection (VAD)...');

  if (!progressBar) console.error("ProgressBar not found!");
  if (!train) console.error("Train not found!");

  // Reset
  if (progressBar) progressBar.style.width = '0%';
  if (train) train.style.left = '0%';

  try {
    // Check if VAD is loaded; verify global objects
    if (typeof vad === 'undefined') {
      throw new Error("VAD library not loaded");
    }

    const myvad = await vad.MicVAD.new({
      onFrameProcessed: (probs) => {
        if (!globalVoiceActive) return;

        const probability = probs.isSpeech;
        // Lower threshold for better sensitivity, log occasionally
        const isSpeech = probability > 0.3;

        if (Math.random() < 0.05) console.log("VAD Prob:", probability.toFixed(2));

        if (isSpeech) {
          let current = parseFloat(progressBar.style.width) || 0;
          if (current < 100) {
            const step = 0.8; // Faster progress
            current += step;
            if (current > 100) current = 100;

            if (progressBar) {
              progressBar.style.width = current + '%';
              progressBar.innerText = Math.floor(current) + '%';
            }
            if (train) train.style.left = current + '%';

            if (current >= 100) {
              finishVoiceGame(feedback);
            }
          }
        }
      },
      onVADMisfire: () => {
        console.log("VAD Misfire (noise)");
      }
    });

    globalVoiceActive = true;
    globalVADInstance = myvad;
    myvad.start();
    console.log("VAD Started successfully");

  } catch (err) {
    console.error("VAD Error/Fallback:", err);
    // Fallback to old energy method if VAD fails
    startMicrophoneDetectionLegacy(train, feedback);
  }
};

function finishVoiceGame(feedback) {
  globalVoiceActive = false;
  if (globalVADInstance) { globalVADInstance.pause(); }

  feedback.innerText = "Пойыз жүріп кетеді! Тамаша! ";
  feedback.className = "feedback success";
  showReward();

  setTimeout(() => {
    const container = document.getElementById('voiceGameContainer');
    const trainContainer = document.getElementById('voiceTrainContainer');
    if (container) container.style.display = 'block';
    if (trainContainer) trainContainer.style.display = 'none';
    const centerBtn = document.getElementById('voiceCenterBtn');
    if (centerBtn) centerBtn.style.display = 'flex';

    if (window.initVoiceGame) window.initVoiceGame();
    if (typeof initAlippe === 'function') initAlippe();
  }, 4000);
}

// Legacy fallback (Energy based)
async function startMicrophoneDetectionLegacy(train, feedback) {
  const progressBar = document.getElementById('voiceProgressBar');
  console.log("Falling back to legacy detection");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    globalVoiceStream = stream;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    globalVoiceContext = audioContext;
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    globalVoiceActive = true;
    let progress = 0;

    function analyze() {
      if (!globalVoiceActive) return;
      requestAnimationFrame(analyze);
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      let average = sum / bufferLength;

      // Simple volume check
      if (average > 30) {
        progress += 0.5;
        if (progress > 100) progress = 100;
        if (progressBar) {
          progressBar.style.width = progress + '%';
          progressBar.innerText = Math.floor(progress) + '%';
          if (train) train.style.left = progress + '%';
        }
        if (progress >= 100) finishVoiceGame(feedback);
      }
    }
    analyze();
  } catch (e) {
    console.error(e);
    feedback.innerText = "Микрофон доступен емес: " + e.message;
  }
}



// ==========================================
// G0 TASKS UPDATES (Shuffle + Click-Preview)
// ==========================================

// Helper for shuffling
function shuffleCardsInTask(screenId) {
  const screen = document.getElementById(screenId);
  if (!screen) return;
  const grid = screen.querySelector('.images-grid');
  if (!grid) return;
  for (let i = grid.children.length; i >= 0; i--) {
    grid.appendChild(grid.children[Math.random() * i | 0]);
  }
}

// 1. Instruments (g0Task3)
window.playInstrumentSound = function () {
  const instruments = ['drum', 'guitar', 'dombra'];
  currentSoundTarget = instruments[Math.floor(Math.random() * instruments.length)];

  const feedback = document.getElementById('g0t3Feedback');
  if (feedback) feedback.innerHTML = " Аспапты табыңыз...";

  new Audio(`sounds/instruments/${currentSoundTarget}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0Task3');
};

window.checkInstrument = function (choice) {
  const feedback = document.getElementById('g0t3Feedback');
  if (!currentSoundTarget) {
    new Audio(`sounds/instruments/${choice}.mp3`).play().catch(e => { });
    return;
  }
  if (choice === currentSoundTarget) {
    if (feedback) { feedback.innerHTML = "Дұрыс! Тамаша!"; feedback.className = "feedback success"; }
    showReward();
    currentSoundTarget = null;
  } else {
    playError();
    if (feedback) { feedback.innerHTML = "Қате"; feedback.className = "feedback error"; }
  }
};

// 2. Animals (g0Task4)
window.playRandomAnimal = function () {
  const animals = ['horse', 'cow', 'sheep'];
  currentSoundTarget = animals[Math.floor(Math.random() * animals.length)];

  const feedback = document.getElementById('g0t4Feedback');
  if (feedback) feedback.innerHTML = " Жануарды табыңыз...";

  new Audio(`sounds/animals/${currentSoundTarget}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0Task4');
};

window.checkAnimal = function (choice) {
  const feedback = document.getElementById('g0t4Feedback');
  if (!currentSoundTarget) {
    new Audio(`sounds/animals/${choice}.mp3`).play().catch(e => { });
    return;
  }
  if (choice === currentSoundTarget) {
    if (feedback) { feedback.innerHTML = "Дұрыс!"; feedback.className = "feedback success"; }
    showReward();
    currentSoundTarget = null;
  } else {
    playError();
    if (feedback) { feedback.innerHTML = "Қате"; feedback.className = "feedback error"; }
  }
};

// 3. Nature (g0Task6)
window.playRandomNature = function () {
  const nature = ['bird', 'water', 'wind'];
  currentSoundTarget = nature[Math.floor(Math.random() * nature.length)];

  const feedback = document.getElementById('g0t6Feedback');
  if (feedback) feedback.innerHTML = " Табиғат құбылысын табыңыз...";

  new Audio(`sounds/nature/${currentSoundTarget}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0Task6');
};

window.checkNature = function (choice) {
  const feedback = document.getElementById('g0t6Feedback');
  if (!currentSoundTarget) {
    new Audio(`sounds/nature/${choice}.mp3`).play().catch(e => { });
    return;
  }
  if (choice === currentSoundTarget) {
    if (feedback) { feedback.innerHTML = "Дұрыс!"; feedback.className = "feedback success"; }
    showReward();
    currentSoundTarget = null;
  } else {
    playError();
    if (feedback) { feedback.innerHTML = "Қате"; feedback.className = "feedback error"; }
  }
};

/* ==========================================
   MOVED/COPIED G0 TASK WRAPPERS
   ========================================== */

// 1. Wild Animals G0
window.playRandomWildAnimalG0 = function () {
  const animals = ['lion', 'wolf', 'bear'];
  currentSoundTarget = animals[Math.floor(Math.random() * animals.length)];
  const feedback = document.getElementById('g0tWildFeedback');
  if (feedback) feedback.innerText = " Жануарды табыңыз...";

  new Audio(`sounds/wild_animals/${currentSoundTarget}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0TaskWild');
};

window.checkWildAnimalG0 = function (choice) {
  const feedback = document.getElementById('g0tWildFeedback');
  if (!currentSoundTarget) { new Audio(`sounds/wild_animals/${choice}.mp3`).play(); return; }
  if (choice === currentSoundTarget) {
    feedback.innerText = "Дұрыс! Тамаша!"; feedback.className = "feedback success";
    showReward(); currentSoundTarget = null;
  } else {
    playError(); feedback.innerText = "Қате"; feedback.className = "feedback error";
  }
};

// 2. Technical 2 G0
window.playRandomTechnicalNoiseG0 = function () {
  const map = { 'rifle': 'rifle', 'machinegun': 'machine_gun', 'cannon': 'cannon' };
  const keys = Object.keys(map);
  const chosenKey = keys[Math.floor(Math.random() * keys.length)];

  currentSoundTarget = chosenKey;
  const feedback = document.getElementById('g0tTech2Feedback');
  if (feedback) feedback.innerText = " Дыбысты табыңыз...";

  new Audio(`sounds/technical_noises/${map[chosenKey]}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0TaskTech2');
};

window.checkTechnicalNoiseG0 = function (choice) {
  const feedback = document.getElementById('g0tTech2Feedback');
  const map = { 'rifle': 'rifle', 'machinegun': 'machine_gun', 'cannon': 'cannon' };

  if (!currentSoundTarget) { new Audio(`sounds/technical_noises/${map[choice]}.mp3`).play(); return; }

  if (choice === currentSoundTarget) {
    feedback.innerText = "Дұрыс!"; feedback.className = "feedback success";
    showReward(); currentSoundTarget = null;
  } else {
    playError(); feedback.innerText = "Қате"; feedback.className = "feedback error";
  }
};

// 3. Appliances G0
// 3. Appliances G0 (Merged into Household)
// KEPT FOR BACKWARD COMPAT (if needed) but essentially deprecated by Household Logic below

// ========== NEW HOUSEHOLD LOGIC (MERGED) ==========
window.playRandomHouseholdG0 = function () {
  const homeItems = ['phone', 'clock', 'bike', 'doorbell', 'schoolbell'];
  const workshopItems = ['saw', 'sewing'];
  // Grade 1 shows only three options, so the random bank matches those buttons.
  const allItems = ['phone', 'clock', 'bike'];

  currentSoundTarget = allItems[Math.floor(Math.random() * allItems.length)];

  const feedback = document.getElementById('g0t9Feedback');
  if (feedback) feedback.innerText = "Дыбысты табыңыз...";

  let path = "";
  if (homeItems.includes(currentSoundTarget)) {
    const fileMap = { 'phone': 'phone.mp3', 'clock': 'clock.mp3', 'bike': 'bike.mp3', 'doorbell': 'doorbell.mp3', 'schoolbell': 'school_bell.mp3' };
    path = `sounds/Household sounds/${fileMap[currentSoundTarget]}`;
  } else if (workshopItems.includes(currentSoundTarget)) {
    const fileMap = { 'saw': 'saw', 'sewing': 'sewing_machine' };
    path = `sounds/technical/${fileMap[currentSoundTarget]}.mp3`;
  } else {
    path = `sounds/appliances/${currentSoundTarget}.mp3`;
  }

  new Audio(path).play().catch(e => { console.error(e); });
  shuffleCardsInTask('g0Task9');
};

window.checkHouseholdG0 = function (choice) {
  const feedback = document.getElementById('g0t9Feedback');
  const homeItems = ['phone', 'clock', 'bike', 'doorbell', 'schoolbell'];
  const workshopItems = ['saw', 'sewing'];

  if (!currentSoundTarget) {
    let path = "";
    if (homeItems.includes(choice)) {
      const fileMap = { 'phone': 'phone.mp3', 'clock': 'clock.mp3', 'bike': 'bike.mp3', 'doorbell': 'doorbell.mp3', 'schoolbell': 'school_bell.mp3' };
      path = `sounds/Household sounds/${fileMap[choice]}`;
    } else if (workshopItems.includes(choice)) {
      const fileMap = { 'saw': 'saw', 'sewing': 'sewing_machine' };
      path = `sounds/technical/${fileMap[choice]}.mp3`;
    } else {
      path = `sounds/appliances/${choice}.mp3`;
    }
    new Audio(path).play().catch(e => { });
    return;
  }

  if (choice === currentSoundTarget) {
    if (feedback) { feedback.innerText = "Дұрыс! Тамаша!"; feedback.className = "feedback success"; }
    showReward();
    currentSoundTarget = null;
  } else {
    playError();
    if (feedback) { feedback.innerText = "Қате"; feedback.className = "feedback error"; }
  }
};


// 4. Tech 4 G0
window.playRandomTechG0 = function () {
  const items = ['tractor', 'saw', 'sewing'];
  const fileMap = { 'tractor': 'tractor', 'saw': 'saw', 'sewing': 'sewing_machine' };

  currentSoundTarget = items[Math.floor(Math.random() * items.length)];

  const feedback = document.getElementById('g0tTech4Feedback');
  if (feedback) feedback.innerText = " Техниканы табыңыз...";

  new Audio(`sounds/technical/${fileMap[currentSoundTarget]}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0TaskTech4');
};
window.checkTechG0 = function (choice) {
  const feedback = document.getElementById('g0tTech4Feedback');
  const fileMap = { 'tractor': 'tractor', 'saw': 'saw', 'sewing': 'sewing_machine' };

  if (!currentSoundTarget) { new Audio(`sounds/technical/${fileMap[choice]}.mp3`).play(); return; }
  if (choice === currentSoundTarget) {
    feedback.innerText = "Дұрыс!"; feedback.className = "feedback success";
    showReward(); currentSoundTarget = null;
  } else {
    playError(); feedback.innerText = "Қате"; feedback.className = "feedback error";
  }
};

// 5. Emotions G0
window.playRandomHumanSoundG0 = function () {
  const items = ['laugh', 'cry', 'cough'];
  currentSoundTarget = items[Math.floor(Math.random() * items.length)];

  const feedback = document.getElementById('g0tEmotionFeedback');
  if (feedback) feedback.innerText = "Эмоцияны табыңыз...";

  new Audio(`sounds/human/${currentSoundTarget}.mp3`).play().catch(e => { });
  shuffleCardsInTask('g0TaskEmotion');
};
window.checkHumanSoundG0 = function (choice) {
  const feedback = document.getElementById('g0tEmotionFeedback');
  if (!currentSoundTarget) { new Audio(`sounds/human/${choice}.mp3`).play(); return; }

  if (choice === currentSoundTarget) {
    feedback.innerText = "Дұрыс!"; feedback.className = "feedback success";
    showReward(); currentSoundTarget = null;
  } else {
    playError(); feedback.innerText = "Қате"; feedback.className = "feedback error";
  }
};


/* ==========================================
   RADIAL MENU TOGGLE & ALIPPE FIX
   ========================================== */
window.toggleRadialGradeMenu = function (btn) {
  const container = btn.closest('.radial-menu-container');
  if (container) {
    const isActive = container.classList.toggle('active');

    // If active, ensure Alippe is present
    if (isActive) {
      if (window.initAlippe) window.initAlippe();
    }
  }
};

// Ensure Alippe initializes on any screen change or load
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (window.initAlippe) window.initAlippe();
  }, 500);
});

// Hook into showScreen if possible (global override or interval check)
// Since we can't easily override global function from here without race conditions,
// we'll use a periodic check or rely on the toggle/onclick events.


// Recorded listening exercises and isolated sound properties for grades 2–4.
document.addEventListener('DOMContentLoaded', () => {
  const tr = (kk, ru) => window.getProfileLang?.() === 'ru' ? ru : kk;
  const intonations = [
    { id: 'question', labels: ['Сұраулы сөйлем', 'Вопрос'], icon: '❓', src: 'sounds/intonation/question.mpeg' },
    { id: 'statement', labels: ['Хабарлы сөйлем', 'Сообщение'], icon: '💬', src: 'sounds/kk-human/бала нан жеді.mp4' },
    { id: 'exclamation', labels: ['Лепті сөйлем', 'Восклицание'], icon: '❗', src: 'sounds/intonation/exclamation.mpeg' },
  ];
  const speakers = [
    { id: 'child', labels: ['Бала', 'Ребёнок'], icon: '🧒' },
    { id: 'adult', labels: ['Ересек', 'Взрослый'], icon: '🧑' },
    { id: 'both', labels: ['Екеуі де', 'Оба'], icon: '🧑‍🧒' },
  ];


  // A decodable file can be silent. Look for a varying waveform in at least
  // one channel; a constant DC offset is not a playable sample of speech.
  // This is a technical check only, not validation of a speaker or recording.
  function hasRecordedSignal(audio) {
    for (let channel = 0; channel < audio.numberOfChannels; channel++) {
      const samples = audio.getChannelData(channel);
      let low = Infinity, high = -Infinity;
      // Decoding to the output sample rate can introduce ringing at the
      // boundaries of a constant signal. Inspect the recording's interior.
      const edge = Math.min(Math.floor(samples.length / 10), Math.ceil((audio.sampleRate || 0) * 0.02));
      for (let i = edge; i < samples.length - edge; i++) {
        low = Math.min(low, samples[i]);
        high = Math.max(high, samples[i]);
        if (high - low > 1 / 32768) return true;
      }
    }
    return false;
  }

  const activities = {
    intonation: { title: ['Интонация', 'Интонация'], prompt: ['Сөйлемді тыңда. Интонациясын таңда.', 'Послушай предложение и выбери интонацию.'], choices: intonations },
    dialog: { title: ['Диалог', 'Диалог'], prompt: ['Жазбаны тыңда. Кім сөйлеп тұр?', 'Послушай запись. Кто говорит?'], choices: speakers },
    claps: { title: ['Шапалақ саны', 'Счёт хлопков'], prompt: ['Тыңда. Неше рет шапалақ соғылды?', 'Послушай. Сколько раз хлопнули в ладоши?'],
      choices: [5, 6, 7].map((count, i) => ({ id: String(count), labels: [String(count), String(count)], icon: '', src: 'sounds/igrak/' + ['5 хлопков.mp3', '6 хлопок.mp3', '7 хлопков.mp3'][i] })) },
    duration: { title: ['Дыбыс ұзақтығы', 'Длительность'], prompt: ['Дыбыс ұзақ па, қысқа ма?', 'Звук длинный или короткий?'],
      choices: [{ id: 'long', labels: ['Ұзақ', 'Длинный'], icon: '⏳', seconds: 1.4, gain: .14 }, { id: 'short', labels: ['Қысқа', 'Короткий'], icon: '⏱️', seconds: .25, gain: .14 }] },
    volume: { title: ['Дыбыс қаттылығы', 'Громкость'], prompt: ['Дыбыстың қаттылығын таңда.', 'Выбери громкость звука.'],
      choices: [{ id: 'loud', labels: ['Қатты', 'Громко'], icon: '🔊', seconds: .8, gain: .28 }, { id: 'quiet', labels: ['Ақырын', 'Тихо'], icon: '🔉', seconds: .8, gain: .075 },
        { id: 'soft', labels: ['Өте ақырын', 'Очень тихо'], icon: '🔈', seconds: .8, gain: .02 }] },
  };

  // A common reference tone keeps pitch, timbre and envelope identical while one property changes.
  function toneFile({ seconds, gain }) {
    const rate = 16000, frames = Math.round(rate * seconds), buffer = new ArrayBuffer(44 + frames * 2);
    const view = new DataView(buffer);
    function tag(at, value) { for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i)); }
    tag(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); tag(8, 'WAVEfmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    tag(36, 'data'); view.setUint32(40, frames * 2, true);
    for (let i = 0; i < frames; i++) {
      const ramp = Math.min(1, i / 128, (frames - 1 - i) / 128);
      view.setInt16(44 + i * 2, Math.round(32767 * gain * ramp * Math.sin(2 * Math.PI * 440 * i / rate)), true);
    }
    return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  }
  const modeSelector = document.getElementById('g2SoundPropertyMode');
  const modeLabel = document.getElementById('g2SoundPropertyLabel');
  function localizeModes() {
    modeLabel.textContent = tr('Жаттығуды таңда', 'Выбери упражнение');
    for (const opt of modeSelector.options) opt.textContent = tr(...activities[opt.value].title);
  }
  localizeModes();
  window.addEventListener('profile-language-change', localizeModes);
  for (const root of document.querySelectorAll('[data-speech-listening]')) {
    const screen = root.closest('.screen'), grade = Number(root.dataset.speechListening);
    const mode = root.dataset.mode || (grade === 4 ? 'dialog' : 'intonation');
    const isDialog = mode === 'dialog', activity = activities[mode], choices = activity.choices;
    const isIntonation = grade === 3 && mode === 'intonation';
    for (const choice of choices) if (choice.seconds) choice.src = toneFile(choice);
    const strings = [], samples = new Map();
    let session, player, playbackTimeout, ready = false, notice, validator;
    let sourceRevision = 0;

    function element(tag, parent, labels, className) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (tag === 'button') node.type = 'button';
      if (labels) {
        const update = () => { node.textContent = tr(...labels); };
        strings.push(update); update();
      }
      parent.append(node);
      return node;
    }
    element('h2', root, activity.title);
    element('p', root, activity.prompt);
    if (isDialog || isIntonation) {
      const setup = element('details', root);
      setup.open = isDialog;
      if (isIntonation) setup.dataset.intonationSetup = '';
      element('summary', setup, ['Педагогке: үлгілерді таңдау', 'Педагогу. Выбрать образцы']);
      element('p', setup, isDialog
        ? ['Үш бөлек аудиожазбаны таңдаңыз: бала, ересек және олардың диалогі. Әр үлгі 30 секундқа дейін. Жазбалар осы бетте ғана қолданылады.',
          'Выберите три отдельные аудиозаписи длиной до 30 секунд. В первой говорит ребёнок, во второй взрослый, в третьей звучит их диалог. Файлы используются только на этой странице.']
        : ['Мүмкін болса, бір сөйлемді үш түрлі интонациямен жазыңыз. Үш жазба да таңдалғанда ғана жаңа жинақ қолданылады. Әр жазба 30 секундқа дейін. Файлдар ешқайда жіберілмейді.',
          'По возможности запишите одно предложение с тремя разными интонациями. Новый набор применяется только после выбора всех трёх записей. Каждая запись до 30 секунд. Файлы никуда не отправляются.']);
      for (const choice of choices) {
        const row = element('p', setup), label = element('label', row);
        element('span', label, choice.labels);
        const input = element('input', label);
        input.type = 'file'; input.accept = 'audio/*';
        if (isDialog) input.dataset.speaker = choice.id;
        else input.dataset.intonationSample = choice.id;
        input.style.cssText = 'display:block;max-width:100%;min-height:44px;';
        let revision = 0;
        input.addEventListener('change', async () => {
          const token = ++revision, batch = sourceRevision;
          const old = samples.get(choice.id);
          samples.delete(choice.id);
          reset();
          if (old) URL.revokeObjectURL(old.src);
          const file = input.files[0];
          if (!file) return;
          try {
            if (file.size > 12 * 1024 * 1024) throw new Error('size');
            const buffer = await file.arrayBuffer();
            const digest = (await crypto.subtle.digest('SHA-256', buffer));
            const fingerprint = Array.from(new Uint8Array(digest)).join('-');
            validator ||= new (window.AudioContext || window.webkitAudioContext)();
            const decoded = await validator.decodeAudioData(buffer);
            if (revision !== token || batch !== sourceRevision) return;
            if (!decoded.length || !(decoded.duration > 0 && decoded.duration <= 30)) throw new Error('duration');
            if (!hasRecordedSignal(decoded)) throw new Error('silence');
            if ([...samples.values()].some(sample => sample.fingerprint === fingerprint)) throw new Error('duplicate');
            samples.set(choice.id, { src: URL.createObjectURL(file), fingerprint });
            reset();
            if (samples.size === choices.length) {
              setup.open = false;
              if (isIntonation) setNotice(['Педагогтің үш жазбасы дайын. Алдымен тыңда.', 'Три записи педагога готовы. Сначала послушай.']);
            } else if (isIntonation) {
              const count = samples.size + '/' + choices.length;
              setNotice([count + ' жазба қабылданды. Қалған жазбаларды таңдаңыз.', 'Принято записей: ' + count + '. Выберите оставшиеся записи.']);
            }
          } catch (error) {
            if (revision !== token || batch !== sourceRevision) return;
            input.value = '';
            setNotice(error.message === 'duplicate' ? ['Осы файл таңдалған. Басқа жазбаны таңдаңыз.', 'Этот файл уже выбран. Нужна другая запись.']
              : error.message === 'silence' ? ['Жазбада дыбыс жоқ. Басқа жазбаны таңдаңыз.', 'В записи нет звука. Выберите другую запись.']
              : ['Файл ашылмады. 30 секундтан аспайтын аудиожазбаны таңдаңыз.', 'Не удалось принять файл. Выберите аудиозапись длиной до 30 секунд.']);
          }
        });
      }
      if (isIntonation) {
        const useDefault = element('button', setup, ['Бастапқы жазбаларға оралу', 'Вернуть исходные записи'], 'btn btn-secondary');
        useDefault.dataset.intonationDefault = '';
        useDefault.addEventListener('click', () => {
          ++sourceRevision;
          for (const input of setup.querySelectorAll('input[type=file]')) input.value = '';
          const retired = [...samples.values()];
          samples.clear(); reset();
          for (const sample of retired) URL.revokeObjectURL(sample.src);
          setNotice(['Бастапқы жазбалар таңдалды.', 'Выбраны исходные записи.']);
          setup.open = false;
          listen.focus();
        });
      }
    }
    const actions = element('div', root, null, 'learning-actions');
    const listen = element('button', actions, ['🔊 Тыңдау / қайталау', '🔊 Слушать / повторить'], 'btn btn-primary');
    listen.dataset.speechPlay = '';
    const answers = element('div', root, null, 'learning-sound-options');
    for (const choice of choices) {
      const btn = element('button', answers, choice.labels.map(label => choice.icon + ' ' + label));
      btn.dataset.speechAnswer = choice.id;
      btn.addEventListener('click', () => {
        if (!ready || !screen.classList.contains('active')) return;
        const result = session.answer(choice.id);
        if (!result.accepted) return;
        if (!result.correct) {
          playError();
          setNotice(['Қате', 'Ошибка']);
          return;
        }
        ready = false;
        updateControls();
        setNotice(['✓ Дұрыс!', '✓ Правильно!']);
        const { results, total, attempts } = session.state;
        const progress = { completed: results.length, results, attempts };
        if (grade === 2) window.CorexGrades?.recordListening(mode === 'claps' ? '2.1.1.19' : '2.1.1.4:' + mode, progress, { grade: 2, program: 'legacy-grade-two' });
        // Table 12 phonetics shares objective numbers with Table 11 listening.
        // Persist a full round only, so re-entry cannot replace it with a partial record.
        if (isIntonation && results.length === total) {
          const objective = samples.size === choices.length ? '3.1.1.2:teacher' : '3.1.1.2';
          window.CorexGrades?.recordListening(objective, progress, { grade: 3, table: 12 });
        }
        window.showReward?.(advanceRound);
      });
    }
    const feedback = element('div', root, null, 'learning-feedback');
    feedback.id = grade === 2 ? 'g2Feedback-' + mode : isDialog ? 'g4t2Feedback' : 'g3t2Feedback';
    feedback.setAttribute('role', 'status');
    const bottom = element('div', root, null, 'learning-actions');
    const next = element('button', bottom, ['Келесі', 'Дальше'], 'btn btn-primary');
    next.dataset.speechNext = '';
    function advanceRound() {
      if (!session?.next()) return;
      if (!session.current) session.restart();
      prepareRound();
      listen.focus();
    }
    next.addEventListener('click', advanceRound);
    const back = element('button', bottom, ['← Артқа', '← Назад'], 'btn btn-secondary');
    back.addEventListener('click', () => window.showScreen('grade' + grade + 'Menu'));

    function setNotice(labels) {
      notice = labels; feedback.textContent = tr(...labels);
    }
    function updateControls() {
      listen.disabled = !session || Boolean(player) || session.state.answered;
      for (const btn of answers.children) btn.disabled = !ready;
      next.disabled = !session?.state.answered;
    }
    function stop() {
      clearTimeout(playbackTimeout); playbackTimeout = undefined;
      if (player) {
        const media = player; player = null;
        media.onended = media.onerror = media.onpause = media.ontimeupdate = null;
        media.pause();
      }
      ready = false;
    }
    function prepareRound() {
      stop(); updateControls();
      setNotice(session ? ['Алдымен жазбаны тыңда.', 'Сначала послушай запись.']
        : ['Педагог үш үлгіні таңдаған соң бастауға болады.', 'Можно начать, когда педагог выберет три образца.']);
    }
    function reset() {
      const useTeacherSamples = (isIntonation || isDialog) && samples.size === choices.length;
      session = isDialog && !useTeacherSamples ? null :
        window.CorexLearning.create(choices.map(choice => ({
          id: choice.id, answer: choice.id, src: useTeacherSamples ? samples.get(choice.id).src : choice.src,
        })));
      prepareRound();
    }
    listen.addEventListener('click', () => {
      if (!session?.current || player || session.state.answered) return;
      ready = false;
      const media = new Audio(session.current.src);
      player = media;
      updateControls();
      setNotice(['Тыңда…', 'Слушай…']);
      const finish = (heard) => {
        if (player !== media) return;
        stop();
        if (!screen.classList.contains('active')) return;
        ready = heard;
        if (heard) session.markHeard();
        updateControls();
        setNotice(heard ? ['Жауапты таңда.', 'Выбери ответ.']
          : ['Дыбыс ойнатылмады. Қайта тыңдап көр.', 'Запись не прозвучала. Нажми «Слушать / повторить».']);
      };
      media.onended = () => finish(true);
      media.onerror = () => finish(false);
      media.onpause = () => { if (!media.ended) finish(false); };
      // Startup or stalled playback must not lock the exercise or unlock answers.
      // A advancing 30-second teacher clip may continue beyond this idle window.
      let previousTime = media.currentTime;
      function armTimeout() {
        clearTimeout(playbackTimeout);
        playbackTimeout = setTimeout(() => finish(false), 8000);
      }
      media.ontimeupdate = () => {
        if (media.currentTime <= previousTime) return;
        previousTime = media.currentTime;
        armTimeout();
      };
      armTimeout();
      try { media.play().catch(() => finish(false)); }
      catch (_) { finish(false); }
    });
    reset();
    if (grade === 2) {
      const switchMode = () => { root.hidden = modeSelector.value !== mode; reset(); };
      modeSelector.addEventListener('change', switchMode); switchMode();
    }
    let active = screen.classList.contains('active');
    new MutationObserver(() => {
      const visible = screen.classList.contains('active');
      if (active === visible) return;
      active = visible; reset();
    }).observe(screen, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('profile-language-change', () => {
      strings.forEach(update => update());
      feedback.textContent = tr(...notice);
    });
    window.addEventListener('pagehide', event => {
      stop();
      if (!event.persisted) {
        ++sourceRevision;
        for (const sample of samples.values()) URL.revokeObjectURL(sample.src);
        for (const choice of choices) if (choice.seconds) URL.revokeObjectURL(choice.src);
        validator?.close().catch(() => {});
      }
    });
    window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
  }
});
