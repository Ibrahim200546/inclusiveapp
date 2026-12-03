(function () {
  const PROFILE_LANG_KEY = 'profileLang';
  const SHARED_LOCALE_KEY = 'locale';
  const VALID_LANGS = new Set(['kk', 'ru']);

  const kkAlippeData = [
    { letter: 'А', word: 'Алма', icon: '🍎', words: ['Алма', 'Ата', 'Ана'] },
    { letter: 'Ә', word: 'Әтеш', icon: '🐓', words: ['Әтеш', 'Әже', 'Ән'] },
    { letter: 'Б', word: 'Бақа', icon: '🐸', words: ['Бақа', 'Бал', 'Балық'] },
    { letter: 'В', word: 'Вагон', icon: '🚃', words: ['Вагон', 'Велосипед', 'Вертолёт'] },
    { letter: 'Г', word: 'Гүл', icon: '🌺', words: ['Гүл', 'Гитара', 'Галстук'] },
    { letter: 'Ғ', word: 'Ғарыш', icon: '🚀', words: ['Ғарыш', 'Ғалым', 'Ғаламтор'] },
    { letter: 'Д', word: 'Доп', icon: '⚽', words: ['Доп', 'Достық', 'Дала'] },
    { letter: 'Е', word: 'Есік', icon: '🚪', words: ['Есік', 'Етік', 'Ешкі'] },
    { letter: 'Ё', word: 'Шахтёр', icon: '👷', words: ['Шахтёр', 'Ёлка', 'Ёжик'] },
    { letter: 'Ж', word: 'Жүзім', icon: '🍇', words: ['Жүзім', 'Жол', 'Жалау'] },
    { letter: 'З', word: 'Зебра', icon: '🦓', words: ['Зебра', 'Зымыран', 'Заң'] },
    { letter: 'И', word: 'Ит', icon: '🐕', words: ['Ит', 'Ине', 'Игілік'] },
    { letter: 'Й', word: 'Ай', icon: '🌙', words: ['Ай', 'Тай', 'Май'] },
    { letter: 'К', word: 'Күн', icon: '☀️', words: ['Күн', 'Кітап', 'Кеме'] },
    { letter: 'Қ', word: 'Қоян', icon: '🐇', words: ['Қоян', 'Қалам', 'Қасық'] },
    { letter: 'Л', word: 'Лақ', icon: '🐐', words: ['Лақ', 'Лимон', 'Лента'] },
    { letter: 'М', word: 'Мысық', icon: '🐱', words: ['Мысық', 'Машина', 'Мектеп'] },
    { letter: 'Н', word: 'Нан', icon: '🍞', words: ['Нан', 'Найза', 'Наурыз'] },
    { letter: 'Ң', word: 'Қоңыз', icon: '🪲', words: ['Қоңыз', 'Таң', 'Шаң'] },
    { letter: 'О', word: 'Орындық', icon: '🪑', words: ['Орындық', 'Ойыншық', 'Оқушы'] },
    { letter: 'Ө', word: 'Өрік', icon: '🍑', words: ['Өрік', 'Өзен', 'Өрмекші'] },
    { letter: 'П', word: 'Піл', icon: '🐘', words: ['Піл', 'Парта', 'Поезд'] },
    { letter: 'Р', word: 'Робот', icon: '🤖', words: ['Робот', 'Раушан', 'Радио'] },
    { letter: 'С', word: 'Сәбіз', icon: '🥕', words: ['Сәбіз', 'Сабын', 'Сағат'] },
    { letter: 'Т', word: 'Тышқан', icon: '🐁', words: ['Тышқан', 'Терезе', 'Тау'] },
    { letter: 'У', word: 'Аққу', icon: '🦢', words: ['Аққу', 'Уық', 'Уақыт'] },
    { letter: 'Ұ', word: 'Ұшақ', icon: '✈️', words: ['Ұшақ', 'Ұлт', 'Ұстаз'] },
    { letter: 'Ү', word: 'Үкі', icon: '🦉', words: ['Үкі', 'Үй', 'Үтік'] },
    { letter: 'Ф', word: 'Фонтан', icon: '⛲', words: ['Фонтан', 'Футбол', 'Фишка'] },
    { letter: 'Х', word: 'Хабар', icon: '📣', words: ['Хабар', 'Хат', 'Хан'] },
    { letter: 'Һ', word: 'Айдаһар', icon: '🐉', words: ['Айдаһар', 'Гауһар', 'Жиһаз'] },
    { letter: 'Ц', word: 'Цирк', icon: '🎪', words: ['Цирк', 'Цемент', 'Центр'] },
    { letter: 'Ч', word: 'Чемодан', icon: '🧳', words: ['Чемодан', 'Чек', 'Чемпион'] },
    { letter: 'Ш', word: 'Шар', icon: '🎈', words: ['Шар', 'Шана', 'Шалбар'] },
    { letter: 'Щ', word: 'Щетка', icon: '🪥', words: ['Щетка', 'Щи', 'Ащы'] },
    { letter: 'Ъ', word: 'Объектив', icon: '📷', words: ['Объектив', 'Подъезд', 'Съезд'] },
    { letter: 'Ы', word: 'Ыдыс', icon: '🥣', words: ['Ыдыс', 'Ыстық', 'Ырыс'] },
    { letter: 'І', word: 'Ірімшік', icon: '🧀', words: ['Ірімшік', 'Ілу', 'Іні'] },
    { letter: 'Ь', word: 'Апельсин', icon: '🍊', words: ['Апельсин', 'Альбом', 'Мебель'] },
    { letter: 'Э', word: 'Экскаватор', icon: '🏗️', words: ['Экскаватор', 'Экран', 'Электр'] },
    { letter: 'Ю', word: 'Аю', icon: '🐻', words: ['Аю', 'Ою', 'Юла'] },
    { letter: 'Я', word: 'Қияр', icon: '🥒', words: ['Қияр', 'Тақия', 'Яхта'] }
  ];

  const ruAlippeData = [
    { letter: 'А', word: 'Арбуз', icon: '🍉', words: ['Арбуз', 'Аист', 'Апельсин'] },
    { letter: 'Б', word: 'Барабан', icon: '🥁', words: ['Барабан', 'Банан', 'Белка'] },
    { letter: 'В', word: 'Вагон', icon: '🚃', words: ['Вагон', 'Вертолёт', 'Велосипед'] },
    { letter: 'Г', word: 'Гитара', icon: '🎸', words: ['Гитара', 'Гриб', 'Город'] },
    { letter: 'Д', word: 'Дом', icon: '🏠', words: ['Дом', 'Дверь', 'Дерево'] },
    { letter: 'Е', word: 'Енот', icon: '🦝', words: ['Енот', 'Ель', 'Еда'] },
    { letter: 'Ё', word: 'Ёжик', icon: '🦔', words: ['Ёжик', 'Ёлка'] },
    { letter: 'Ж', word: 'Жук', icon: '🐞', words: ['Жук', 'Жираф', 'Журнал'] },
    { letter: 'З', word: 'Зебра', icon: '🦓', words: ['Зебра', 'Зонт', 'Звезда'] },
    { letter: 'И', word: 'Иголка', icon: '🪡', words: ['Иголка', 'Ирис', 'Игра'] },
    { letter: 'Й', word: 'Йогурт', icon: '🥛', words: ['Йогурт', 'Йод'] },
    { letter: 'К', word: 'Кот', icon: '🐱', words: ['Кот', 'Книга', 'Корабль'] },
    { letter: 'Л', word: 'Лиса', icon: '🦊', words: ['Лиса', 'Лимон', 'Лента'] },
    { letter: 'М', word: 'Мяч', icon: '⚽', words: ['Мяч', 'Машина', 'Молоко'] },
    { letter: 'Н', word: 'Нос', icon: '👃', words: ['Нос', 'Ножницы', 'Небо'] },
    { letter: 'О', word: 'Облако', icon: '☁️', words: ['Облако', 'Окно', 'Остров'] },
    { letter: 'П', word: 'Пианино', icon: '🎹', words: ['Пианино', 'Парта', 'Поезд'] },
    { letter: 'Р', word: 'Робот', icon: '🤖', words: ['Робот', 'Ракета', 'Радио'] },
    { letter: 'С', word: 'Солнце', icon: '☀️', words: ['Солнце', 'Самолёт', 'Сапог'] },
    { letter: 'Т', word: 'Телефон', icon: '📱', words: ['Телефон', 'Торт', 'Трактор'] },
    { letter: 'У', word: 'Утка', icon: '🦆', words: ['Утка', 'Улитка', 'Ухо'] },
    { letter: 'Ф', word: 'Фонтан', icon: '⛲', words: ['Фонтан', 'Футбол', 'Фонарь'] },
    { letter: 'Х', word: 'Хлеб', icon: '🍞', words: ['Хлеб', 'Хор', 'Халат'] },
    { letter: 'Ц', word: 'Цирк', icon: '🎪', words: ['Цирк', 'Цветок', 'Центр'] },
    { letter: 'Ч', word: 'Часы', icon: '🕒', words: ['Часы', 'Чай', 'Чемодан'] },
    { letter: 'Ш', word: 'Шар', icon: '🎈', words: ['Шар', 'Шапка', 'Школа'] },
    { letter: 'Щ', word: 'Щётка', icon: '🪥', words: ['Щётка', 'Щенок', 'Щи'] },
    { letter: 'Ъ', word: 'Подъезд', icon: '🏢', words: ['Подъезд', 'Съезд', 'Объект'] },
    { letter: 'Ы', word: 'Сыр', icon: '🧀', words: ['Сыр', 'Дым', 'Мыло'] },
    { letter: 'Ь', word: 'Конь', icon: '🐴', words: ['Конь', 'Тень', 'Пень'] },
    { letter: 'Э', word: 'Экран', icon: '🖥️', words: ['Экран', 'Эхо', 'Экскаватор'] },
    { letter: 'Ю', word: 'Юла', icon: '🧸', words: ['Юла', 'Юбка', 'Юг'] },
    { letter: 'Я', word: 'Яблоко', icon: '🍎', words: ['Яблоко', 'Яхта', 'Ящик'] }
  ];

  const ruText = {
    '🎧 Сиқырлы Дыбыстар Әлемі': '🎧 Волшебный мир звуков',
    'Сиқырлы Дыбыстар Әлемі': 'Волшебный мир звуков',
    'Есту қабілеті нашар балаларға арналған интерактивті платформа': 'Интерактивная платформа для детей с нарушением слуха',
    'Қош келдіңіз! 👋': 'Добро пожаловать! 👋',
    'Бұл платформада сіз дыбыстарды естіп, айтуды үйренесіз.': 'На этой платформе вы будете учиться слышать и произносить звуки.',
    'Ойындар мен тапсырмалар арқылы есту қабілетіңізді дамытасыз!': 'Игры и задания помогут развивать слуховое восприятие.',
    'Көмекшіңізді таңдаңыз:': 'Выберите помощника:',
    'Түлкі': 'Лиса',
    'Қоян': 'Заяц',
    'Робот': 'Робот',
    'ҚАЗ': 'КАЗ',
    '▶️ Оқуды бастау': '▶️ Начать обучение',
    'Сыныпты': 'Выберите',
    'таңдаңыз': 'класс',
    'Дайындық': 'Подготовка',
    '0-1': '0-1',
    '1-деңгей': '1 уровень',
    '2-деңгей': '2 уровень',
    '3-деңгей': '3 уровень',
    '4-деңгей': '4 уровень',
    '1-сынып': '1 класс',
    '2-сынып': '2 класс',
    '3-сынып': '3 класс',
    '4-сынып': '4 класс',
    'Дыбыстар': 'Звуки',
    'Дыбыспен жұмыс': 'Работа со звуком',
    'Дауыс': 'Голос',
    'Дауыс созу': 'Протягивание голоса',
    '🚂 Дауыс созу': '🚂 Протягивание голоса',
    'Дауыспен жумыс': 'Работа с голосом',
    'Дауыспен жұмыс': 'Работа с голосом',
    'Дауыс шақыру': 'Вызов голоса',
    'Тыныспен жұмыс': 'Дыхательные упражнения',
    'Дыбыс картасы': 'Карта звуков',
    'Сөйлем': 'Предложение',
    'Екпінді әріп': 'Ударная буква',
    'Кеңістікке бағдарлау': 'Ориентация в пространстве',
    '⬅️ Артқа': '⬅️ Назад',
    '← Артқа': '← Назад',
    'Әліппе': 'Азбука',
    'Тану': 'Распознавание',
    'Аспап': 'Инструменты',
    'Жануар': 'Животные',
    'Жануарлар': 'Животные',
    'Үй жануарлар': 'Домашние животные',
    'Ырғақ': 'Ритм',
    'Табиғат': 'Природа',
    'Адам': 'Человек',
    'Көлік': 'Транспорт',
    'Үй': 'Дом',
    'Тұрмыстық': 'Бытовые',
    'дыбыстар': 'звуки',
    'Тұрмыстық дыбыстар': 'Бытовые звуки',
    'Жабайы': 'Дикие',
    'Буындар': 'Слоги',
    'Техника дыбыстар': 'Звуки техники',
    'Техника дыбыстары': 'Звуки техники',
    'Эмоция': 'Эмоции',
    'С-Ш': 'С-Ш',
    'Математика': 'Математика',
    'Сипаты': 'Свойства',
    'Ертегілер': 'Сказки',
    'Әңгіме': 'Рассказ',
    'Диалог': 'Диалог',
    'Мәтін': 'Текст',
    'Бағыт': 'Направление',
    'Бағыттар': 'Направления',
    'Оқу': 'Чтение',
    'Сөздер': 'Слова',
    'Әндер': 'Песни',
    'Интонация': 'Интонация',
    'Екпін': 'Ударение',
    'Техника': 'Техника',
    'Жиілігі': 'Частота',
    'Саны': 'Количество',
    'Әріптер': 'Буквы',
    'Би': 'Танец',
    'Тұрмыс': 'Быт',
    'Адам эмоциясы': 'Эмоции человека',
    'Техниканы тап!': 'Найдите технику!',
    'Эмоцияны немесе әрекетті тап!': 'Найдите эмоцию или действие!',
    'Жануарды дыбысынан тап!': 'Узнайте животное по звуку!',
    'Дыбысты тап!': 'Найдите звук!',
    'Дыбысты тану': 'Распознавание звука',
    'Дыбыс шыққанда "ИӘ" батырмасын басыңыз!': 'Если звук есть, нажмите «ДА»!',
    'Дыбыс шықпаса "ЖОҚ" батырмасын басыңыз!': 'Если звука нет, нажмите «НЕТ»!',
    '🎮 Ойынды бастау': '🎮 Начать игру',
    '✅ ИӘ - Дыбыс бар': '✅ ДА - звук есть',
    '❌ ЖОҚ - Дыбыс жоқ': '❌ НЕТ - звука нет',
    'Дыбысты тыңдап, дұрыс суретті таңдаңыз!': 'Послушайте звук и выберите правильную картинку!',
    'Оқы және белгіле': 'Прочитай и отметь',
    '🚀 Бастау': '🚀 Начать',
    'Бастау': 'Начать',
    'Қайта бастау': 'Начать заново',
    'Қалпына келтіру': 'Сбросить',
    'Келесі сөз': 'Следующее слово',
    'Жазуды бастау': 'Начать запись',
    'Тоқтату': 'Остановить',
    'Тексерілуде...': 'Проверяем...',
    'Дауысты қосу': 'Включить голос',
    'Дыбыстау: қосулы': 'Озвучка: Вкл',
    'Дыбысты қосу үшін басыңыз': 'Нажмите, чтобы включить звук',
    'Басып, сөзді айтыңыз': 'Нажмите и произнесите слово',
    '«Жазуды бастау» батырмасын басып, сөзді айтыңыз.': 'Нажмите "Начать запись" и произнесите слово.',
    'Айтылым тексерілуде...': 'Проверяем произношение...',
    'Музыкалық аспаптар': 'Музыкальные инструменты',
    'Дыбысты тыңдап, қай аспап ойнап тұрғанын табыңыз!': 'Послушайте звук и определите инструмент!',
    'Жануарлар дауысы': 'Голоса животных',
    'Қай жануардың дауысы естіліп тұр?': 'Голос какого животного звучит?',
    'Музыка ырғағы': 'Музыкальный ритм',
    'Музыкалық ырғақ': 'Музыкальный ритм',
    'Музыканы тыңдаңыз және ырғақтың түрін ажыратыңыз!': 'Послушайте музыку и определите тип ритма!',
    'Музыканың қарқынын анықтаңыз: жылдам әлде баяу?': 'Определите темп музыки: быстрый или медленный?',
    'Табиғат дыбыстары': 'Звуки природы',
    'Дыбысты тыңдап, табиғат құбылысын табыңыз.': 'Послушайте звук и найдите явление природы.',
    'Адам дыбыстары': 'Звуки человека',
    'Дыбысты тыңдап, адамның көңіл-күйін немесе әрекетін табыңыз!': 'Послушайте звук и найдите эмоцию или действие человека!',
    'Дыбысты тыңдап, эмоцияны немесе әрекетті анықтаңыз!': 'Послушайте звук и определите эмоцию или действие!',
    'Көліктер дыбысы': 'Звуки транспорта',
    'Дыбысты тыңдап, қандай көлік екенін анықтаңыз!': 'Послушайте звук и определите транспорт!',
    'Қай көліктің дыбысы естіліп тұр?': 'Какой транспорт звучит?',
    'Тұрмыстық жұмыстар': 'Бытовые звуки',
    'Үй мен тұрмыстық техника дыбыстарын табыңыз!': 'Найдите домашние и бытовые звуки!',
    'Сөзді тыңдап, неше буыннан тұратынын табыңыз!': 'Послушайте слово и определите количество слогов!',
    'буын': 'слог',
    'Сөзді тыңдап, қандай дыбыс естілетінін табыңыз!': 'Послушайте слово и определите звук!',
    'Математика тілі': 'Язык математики',
    'Математикалық терминді тыңдап, дұрыс таңбаны табыңыз!': 'Послушайте математический термин и выберите знак!',
    'Дыбыс сипаты': 'Свойства звука',
    'Дыбысты тыңдап, оның ұзақтығын немесе қаттылығын анықтаңыз!': 'Послушайте звук и определите длительность или громкость!',
    'Музыкалық ертегілер': 'Музыкальные сказки',
    'Музыкалық ертегіді тыңдап, қайсысы екенін табыңыз!': 'Послушайте музыкальную сказку и выберите правильную!',
    'Техникалық дыбыстар': 'Технические звуки',
    'Техникамен байланысты шуылды тыңдап, не екенін табыңыз!': 'Послушайте технический шум и определите его!',
    'Техниканың дыбысын тыңдап, оны табыңыз!': 'Послушайте звук техники и найдите её!',
    'Сөйлемнің интонациясын анықтаңыз!': 'Определите интонацию предложения!',
    'Сөзді тыңдап, қай буынға екпін түсетінін табыңыз!': 'Послушайте слово и найдите ударный слог!',
    'Тұрмыстық техника': 'Бытовая техника',
    'Дыбысты тыңдап, қай құрал екенін табыңыз!': 'Послушайте звук и найдите прибор!',
    'Сөздерді тану': 'Распознавание слов',
    'Естіген сөздің түрін анықтаңыз!': 'Определите тип услышанного слова!',
    'Ұлттық әндер': 'Национальные песни',
    'Әннің қай ұлтқа жататынын табыңыз!': 'Определите, к какой культуре относится песня!',
    'Әңгімелерді тыңдау': 'Прослушивание рассказов',
    'Әңгімені тыңдап, сұраққа жауап беріңіз!': 'Послушайте рассказ и ответьте на вопрос!',
    'Сұрақ:': 'Вопрос:',
    'Әңгімені тыңдаңыз...': 'Послушайте рассказ...',
    'Диалогты тыңдап, кімнің сөйлеп тұрғанын анықтаңыз!': 'Послушайте диалог и определите, кто говорит!',
    'Мәтін оқу': 'Чтение текста',
    'Мәтінді дауыстап оқып, жазып алыңыз!': 'Прочитайте текст вслух и запишите!',
    'Оқуды бастау': 'Начать чтение',
    'Күрделі ырғақ': 'Сложный ритм',
    'Ырғақты тыңдап, қанша соққы екенін санаңыз!': 'Послушайте ритм и посчитайте удары!',
    'Дыбыс бағыты': 'Направление звука',
    'Дыбыс қай жақтан шығып жатыр?': 'Откуда исходит звук?',
    'Жабайы жануарлар': 'Дикие животные',
    'Сөйлем құрастыру': 'Составление предложения',
    'құрастыру': 'составление',
    'Біз бірге оқимыз және жазамыз.': 'Мы вместе читаем и пишем.',
    'Етістік': 'Глагол',
    'Суретке басып тыңдаймыз және карточкаларды дұрыс ретке қоямыз.': 'Нажимаем на картинку, слушаем и ставим карточки в правильном порядке.',
    '1-тапсырма': '1-задание',
    '2-тапсырма': '2-задание',
    'Пиктограмманы басып, оның атауын тыңдаңыз.': 'Нажмите на пиктограмму и послушайте её название.',
    'Алдымен Ойнау батырмасын басып, дыбысты тыңдаңыз.': 'Сначала нажмите кнопку «Играть» и послушайте звук.',
    'Ойнау': 'Играть',
    'Келесі': 'Далее',
    'Тыңдау': 'Слушать',
    'Беттегі пиктограммалар кезекпен оқылып жатыр.': 'Пиктограммы на странице читаются по очереди.',
    '1-бет ашылды.': 'Открыта 1-я страница.',
    '2-бет ашылды.': 'Открыта 2-я страница.',
    'Пиктограмманы таңдаңыз.': 'Выберите пиктограмму.',
    '1-сөз': '1-е слово',
    '2-сөз': '2-е слово',
    '3-сөз': '3-е слово',
    'Дайын': 'Готово',
    'Алып тастау': 'Убрать',
    'Тыңдаңыз:': 'Слушайте:',
    'Енді карточкаларды дұрыс ретпен қойыңыз.': 'Теперь поставьте карточки в правильном порядке.',
    'Қате. Қайта тыңдау үшін Ойнау батырмасын басыңыз.': 'Ошибка. Чтобы послушать снова, нажмите кнопку «Играть».',
    'Дұрыс! Керемет орналастырдыңыз.': 'Правильно! Отлично расположили.',
    'тыңдалып жатыр.': 'идёт прослушивание.',
    'Бұл:': 'Это:',
    'Бұл -': 'Это -',
    'Бала доп тепті': 'Мальчик пнул мяч',
    'Мысық сүт ішті': 'Кошка пьет молоко',
    'Қол жуды': 'Помыл руки',
    'Тамақ ішті': 'Ел',
    'Ойнады': 'Играл',
    'Сабақ оқыды, кітап оқыды': 'Занимался, читал книгу',
    'Ұйықтады': 'Спал',
    'Оянды': 'Проснулся',
    'Доп ойнады': 'Играл в мяч',
    'Құрастырды': 'Собирал',
    'Теледидар көрді': 'Смотрел телевизор',
    'Суға түсті': 'Плавал',
    'Қоқыс тастады': 'Выбросил мусор',
    'Сыпырды': 'Подметал',
    'Доп': 'Мяч',
    'Тепті': 'Пнул',
    'Сүт': 'Молоко',
    'Ішті': 'Пил',
    'Нан жеді': 'Ел хлеб',
    'Су ішті': 'Пил воду',
    'Бетін жуды': 'Умылся',
    'Шашын тарады': 'Расчесал волосы',
    'Карталарды төменге сүйреп әкеліңіз немесе басыңыз!': 'Перетащите карточки вниз или нажмите на них!',
    'Карталар:': 'Карточки:',
    'Сөйлем алаңы:': 'Поле предложения:',
    'Жауап карточкалары:': 'Карточки ответов:',
    'Кеңістікке бағдарлау': 'Ориентация в пространстве',
    'Жануарларды дұрыс орынға орналастыр!': 'Разместите животных в правильные места!',
    'Буындап оқу': 'Чтение по слогам',
    'Буындап': 'Чтение',
    'оқу 2.0': 'по слогам 2.0',
    'Сөзді буындарға бөліп оқыңыз!': 'Разделите слово на слоги и прочитайте!',
    '✂️ Буындарға бөл': '✂️ Разделить на слоги',
    'Буындар осында пайда болады…': 'Слоги появятся здесь…',
    '🔊 Барлығын тыңда': '🔊 Прослушать все',
    '👆 Буынды басу арқылы оны тыңдаңыз!': '👆 Нажмите на слог, чтобы прослушать!',
    'Буындап оқу 2.0': 'Чтение по слогам 2.0',
    'Сөз немесе сөйлем енгізіңіз…': 'Введите слово или предложение…',
    'БУЫН': 'СЛОГ',
    'СӨЗ': 'СЛОВО',
    'СӨЗ НЕМЕСЕ СӨЙЛЕМ': 'СЛОВО ИЛИ ПРЕДЛОЖЕНИЕ',
    '👁️ Көрсету': '👁️ Показать',
    '🎧 Тыңдау': '🎧 Слушать',
    '✨ Құрастыру': '✨ Составить',
    '⏹ Тоқтату': '⏹ Остановить',
    '⏳ ЖИ құрап жатыр...': '⏳ ИИ составляет...',
    'ЖИ сөйлемдер құрап жатыр...': 'ИИ составляет предложения...',
    'ЖИ дайын. Сөйлем пирамидасы құрастырылды.': 'ИИ готов. Пирамида предложения составлена.',
    'ЖИ сөйлем құра алмады. Толық сөйлемді өзіңіз енгізіп көріңіз.': 'ИИ не смог составить предложение. Попробуйте ввести полное предложение.',
    'Сөзді буынға бөліп, пирамиданы өсіреміз: әуелі бірінші буын, содан кейін буындар тізбегі толық сөзге дейін.': 'Делим слово на слоги и строим пирамиду: сначала первый слог, затем цепочка слогов до полного слова.',
    'Бірнеше сөз жазсаңыз, пирамида сол сөздермен өседі. Егер тек бір сөз жазсаңыз, ЖИ сол сөзден қарапайым сөйлемдер құрап, пирамиданы өзі жасайды.': 'Если ввести несколько слов, пирамида строится из них. Если ввести одно слово, ИИ сам составит простые предложения.',
    'Жақтарыңызды ашып, еріндеріңізді дөңгелетіңіз': 'Откройте рот и округлите губы',
    'Жарайсың! 🎉': 'Молодец! 🎉',
    'Сен тапсырманы сәтті орындадың!': 'Ты успешно выполнил задание!',
    'Жалғастыру': 'Продолжить',
    'Жабу ❌': 'Закрыть ❌',
    '(Жабу үшін басыңыз)': '(Нажмите, чтобы закрыть)',
    'Монеты': 'Монеты',
    'Ретинг / Рейтинг': 'Рейтинг',
    '🏆 Ретинг / Рейтинг': '🏆 Рейтинг',
    'Тақырып / Тема': 'Тема',
    'Тіл / Язык': 'Язык',
    'Админ: ЖИ батырмалары': 'Админ: кнопки ИИ',
    'ЖИ-Логопед': 'ИИ-логопед',
    'ЖИ Сөйлеуді бағалау': 'ИИ оценка речи',
    'ЖИ': 'ИИ',
    'Сіздің ақылды көмекшіңіз': 'Ваш умный помощник',
    'Сәлеметсіз бе! Мен сіздің ЖИ көмекшіңізбін. Қандай сұрақтарыңыз бар? (Здравствуйте! Я ваш ИИ-помощник. Какие у вас есть вопросы?)': 'Здравствуйте! Я ваш ИИ-помощник. Какие у вас есть вопросы?',
    'Сұрақ қойыңыз... (Задайте вопрос...)': 'Задайте вопрос...',
    'Сөздерді анық айтыңыз': 'Произносите слова чётко',
    'Келесі сөз ✓': 'Следующее слово ✓',
    '🚪 Шығу / Выйти': '🚪 Выйти',
    'Көшбасшылар / Лидеры': 'Лидеры',
    'LEVEL 1': 'УРОВЕНЬ 1',
    'Отыңызды енгізіңіз / Введите ваше имя:': 'Введите ваше имя:',
    'Фото өлшемі тым үлкен (2МБ көп емес) / Размер фото слишком большой (не более 2МБ)': 'Размер фото слишком большой (не более 2 МБ)',
    'Жүктелуде... / Ожидание...': 'Загрузка...',
    'Әлі рейтинг жоқ / Рейтинга пока нет.': 'Рейтинга пока нет.',
    'Құлыптаулы': 'Закрыто',
    'Таңдау': 'Выбрать',
    'Дұрыс!': 'Правильно!',
    'Дұрыс! Жарайсың!': 'Правильно! Молодец!',
    'Қателестің, қайтадан көр!': 'Ошибка, попробуй еще раз!',
    'Қате': 'Ошибка',
    'Қате!': 'Ошибка!',
    'Жоқ, бұл басқа жануар.': 'Нет, это другое животное.',
    'Алдымен дыбысты тыңдаңыз!': 'Сначала послушайте звук!',
    'Алдымен сөзді тыңдаңыз!': 'Сначала послушайте слово!',
    '🎧 Алдымен музыканы тыңдаңыз!': '🎧 Сначала послушайте музыку!',
    '🎵 Тыңдаңыз... Марш па, әлде Вальс па?': '🎵 Слушайте... Марш или вальс?',
    '❌ Қате! Тағы бір тыңдаңыз.': '❌ Ошибка! Послушайте еще раз.',
    'Қате! Саны сәйкес келмейді.': 'Ошибка! Количество не совпадает.',
    'Жарайсың! Дұрыс! 🎉': 'Молодец! Правильно! 🎉',
    'Қате! Қайтадан тыңдап көр.': 'Ошибка! Послушайте еще раз.',
    'Ырғақты тыңдап, қайтала! 🥁': 'Послушай ритм и повтори! 🥁',
    'Қайта бастау 🔄': 'Начать заново 🔄',
    'Қайталау': 'Повторить',
    '🔄 Қайталау': '🔄 Повторить',
    'Раунд': 'Раунд',
    'Тыңда! 👂': 'Слушай! 👂',
    'Енді сен! (Қайтала) 🥁': 'Теперь ты! (Повтори) 🥁',
    'Дұрыс! Келесі деңгей! 🌟': 'Правильно! Следующий уровень! 🌟',
    'Қате! 😔 Кеттік басынан...': 'Ошибка! 😔 Начинаем сначала...',
    'Микрофонға рұқсат керек! (Mic permission needed)': 'Нужен доступ к микрофону!',
    'Дыбыс естілмеді (No Sound)': 'Звук не услышан',
    'Қаттырақ айтшы (Louder)': 'Скажите громче',
    'Жақсы! (Good)': 'Хорошо!',
    'Дыбыс қабылданды (Generic)': 'Звук принят',
    'Керемет! Дұрыс! ✅': 'Отлично! Правильно! ✅',
    'Басқа дыбыс сияқты... 🔄': 'Похоже на другой звук... 🔄',
    'Дұрыс емес...': 'Неправильно...',
    'Тыңдауда... 🎤': 'Слушаю... 🎤',
    'Керемет! Дұрыс айтылды! ✅': 'Отлично! Произнесено правильно! ✅',
    'Тағы бір рет қайталап көрші... 🔄': 'Попробуй повторить еще раз... 🔄',
    'Микрофон қосылуда...': 'Подключение микрофона...',
    'Микрофонға рұқсат жоқ ❌': 'Нет доступа к микрофону ❌',
    '🎤 Айтып көр!': '🎤 Попробуй сказать!',
    '⏹️ Тоқтату': '⏹️ Остановить',
    'Ат': 'Лошадь',
    'Сиыр': 'Корова',
    'Қой': 'Овца',
    'Мысық': 'Кошка',
    'Ит': 'Собака',
    'Марш': 'Марш',
    'Вальс': 'Вальс',
    'Құстар': 'Птицы',
    'Су': 'Вода',
    'Жел': 'Ветер',
    'Күлу': 'Смех',
    'Күлкі': 'Смех',
    'Жылау': 'Плач',
    'Түшкіру': 'Чихание',
    'Жөтелу': 'Кашель',
    'Машина': 'Машина',
    'Ұшақ': 'Самолёт',
    'Пойыз': 'Поезд',
    'Поезд': 'Поезд',
    'Мотоцикл': 'Мотоцикл',
    'Телефон': 'Телефон',
    'Сағат': 'Часы',
    'Велосипед': 'Велосипед',
    'Есік': 'Дверь',
    'Мектеп': 'Школа',
    'Тоңазытқыш': 'Холодильник',
    'Шаңсорғыш': 'Пылесос',
    'Киім жуғыш': 'Стиральная машина',
    'Фен': 'Фен',
    'Қосу': 'Плюс',
    'Азайту': 'Минус',
    'Артық': 'Больше',
    'Кем': 'Меньше',
    'Ұзақ': 'Длинный',
    'Қысқа': 'Короткий',
    'Қатты': 'Громко',
    'Ақырын': 'Тихо',
    'Тыныш': 'Тихо',
    'Қызыл телпек': 'Красная Шапочка',
    'Үш аю': 'Три медведя',
    'Ақшақар': 'Белоснежка',
    'Мылтық': 'Ружьё',
    'Пулемет': 'Пулемёт',
    'Зеңбірек': 'Пушка',
    'Жылдам': 'Быстро',
    'Орташа': 'Средне',
    'Баяу': 'Медленно',
    'Сұрақ': 'Вопрос',
    'Хабарлау': 'Сообщение',
    'Леп': 'Восклицание',
    '1-ші буын': '1-й слог',
    '2-ші буын': '2-й слог',
    '3-ші буын': '3-й слог',
    'Таныс сөз': 'Знакомое слово',
    'Тапсырма': 'Задание',
    'Қазақ': 'Казахская',
    'Орыс': 'Русская',
    'Ағылшын': 'Английская',
    'Жауап 1': 'Ответ 1',
    'Жауап 2': 'Ответ 2',
    'Жауап 3': 'Ответ 3',
    'Бала': 'Ребёнок',
    'Ересек': 'Взрослый',
    'Екеуі де': 'Оба',
    'Трактор': 'Трактор',
    'Ара': 'Пила',
    'Тігін': 'Шитьё',
    'Тігін машинасы': 'Швейная машина',
    'Сол': 'Слева',
    'Оң': 'Справа',
    'Алдынан': 'Спереди',
    'Артынан': 'Сзади',
    'Арыстан': 'Лев',
    'Қасқыр': 'Волк',
    'Аю': 'Медведь',
    'Піл': 'Слон',
    'Бақа': 'Лягушка',
    'Дауыстап': 'Громко',
    'Дауыстар': 'Голоса',
    'Жай': 'Обычно',
    'Жәй': 'Обычно',
    'Жай': 'Обычно',
    'Буындап оқу · 1': 'Чтение по слогам · 1',
    'Техникалық дыбыстар': 'Технические звуки',
    'Сыбырлап': 'Шёпотом',
    'Дауыстап, жай, сыбырлап': 'Громко, обычно, шёпотом',
    'Дауыс күшін таңдап, жануарлардың дыбысын қайтала!': 'Выбери силу голоса и повтори звуки животных!',
    'Жаттығу': 'Упражнение',
    'ДАУЫСТАП 📢': 'ГРОМКО 📢',
    'ЖАЙ 🗣️': 'ОБЫЧНО 🗣️',
    'ЖӘЙ 🗣️': 'ОБЫЧНО 🗣️',
    'СЫБЫРЛАП 🤫': 'ШЁПОТОМ 🤫',
    'Қатты айт!': 'Говори громко!',
    'Жай айт!': 'Говори обычным голосом!',
    'Жәй айт!': 'Говори обычным голосом!',
    'Сыбырла!': 'Шепчи!',
    'Дауыстап, қатты және батыл айтыңыз!': 'Говорите громко, уверенно и смело!',
    'Громко, қатты және батыл айтыңыз!': 'Говорите громко, уверенно и смело!',
    'Дауыстап айт — қатты, батыл дауыспен!': 'Скажите громко — сильным и уверенным голосом!',
    'Громко айт — қатты, батыл дауыспен!': 'Скажите громко — сильным и уверенным голосом!',
    'Жай, қалыпты дауыспен айтыңыз!': 'Говорите обычным, спокойным голосом!',
    'Жәй, қалыпты дауыспен айтыңыз!': 'Говорите обычным, спокойным голосом!',
    'Обычно, қалыпты дауыспен айтыңыз!': 'Говорите обычным, спокойным голосом!',
    'Жай айт — қалыпты, мысалы телефонда!': 'Скажите обычным голосом, как по телефону!',
    'Жәй айт — қалыпты, мысалы телефонда!': 'Скажите обычным голосом, как по телефону!',
    'Обычно айт — қалыпты, мысалы телефонда!': 'Скажите обычным голосом, как по телефону!',
    'Сыбырлап, ақырын айтыңыз!': 'Говорите шепотом, тихо!',
    'Шёпотом, ақырын айтыңыз!': 'Говорите шепотом, тихо!',
    'Сыбырлап айт — тым ақырын, бірақ анық!': 'Скажите шепотом — тихо, но четко!',
    'Шёпотом айт — тым ақырын, бірақ анық!': 'Скажите шепотом — тихо, но четко!',
    'Дауыстар тізбегі': 'Цепочка голосов',
    '🔗 Дауыстар тізбегі': '🔗 Цепочка голосов',
    'Суретке тиіп, дыбысты қайталаңыз!': 'Нажмите на картинку и повторите звук!',
    'Дыбыстарды тиістілікпен қайталаңыз!': 'Повторяйте звуки правильно!',
    '🎤 Дыбыстарды тиістілікпен қайталаңыз!': '🎤 Повторяйте звуки правильно!',
    'Са-бақ': 'У-рок',
    'Қа-лам': 'Руч-ка',
    'Қо-ян': 'За-яц',
    'Мы-сық': 'Кош-ка',
    'Ана': 'Мама',
    'Ба-ла': 'Ре-бё-нок',
    'Мек-теп': 'Шко-ла',
    'А-па': 'Тё-тя',
    'А-та': 'Де-душ-ка',
    'Ал-ма': 'Яб-ло-ко',
    'Гүл': 'Цве-ток',
    'Дәп-тер': 'Тет-радь',
    'Балалар': 'Дети',
    'Алма': 'Яблоко',
    'Балық': 'Рыба',
    'Қалам': 'Ручка',
    'Дәптер': 'Тетрадь',
    'Мектеп': 'Школа',
    'Сабақ': 'Урок',
    'Апа': 'Тётя',
    'Ата': 'Дедушка',
    'жеді': 'ест',
    'ішті': 'пьёт',
    'жуды': 'моет',
    'ойнады': 'играет',
    'Әпке': 'Сестра',
    'банан': 'банан',
    'сорпа': 'суп',
    'Бала ойнады': 'Ребёнок играл',
    'Қыз кітап оқыды': 'Девочка читала книгу',
    'Ана тамақ пісірді': 'Мама приготовила еду',
    'Мен сурет салдым': 'Я нарисовал картинку',
    'Аю — топ-топ': 'Медведь — топ-топ',
    'Мысық — мияу': 'Кошка — мяу',
    'Бақа — бақ-бақ': 'Лягушка — ква-ква',
    'Ит — Аф-Аф': 'Собака — гав-гав',
    'Мен мектепке барамын.': 'Я иду в школу.',
    'Мектепте достарыммен ойнаймын.': 'В школе я играю с друзьями.',
    '🔊 Тыңда': '🔊 Слушать',
    '🔊 Тыңдалуда...': '🔊 Идет прослушивание...',
    '🔊 Тыңдау (Жаңа)': '🔊 Слушать (новое)'
  };

  const kkText = Object.entries(ruText).reduce((acc, [kk, ru]) => {
    if (!acc[ru]) acc[ru] = kk;
    return acc;
  }, {});

  let isApplyingLanguage = false;
  let observer = null;
  let queuedTranslateFrame = 0;
  const queuedTranslateRoots = new Set();
  const translationCache = {
    kk: new Map(),
    ru: new Map()
  };
  const dictionaryEntryCache = new WeakMap();
  const voiceSourceText = new WeakMap();
  const voiceTranslationScope = '#grade0DauyspenmMenu, #grade0DauystarMenu, #g0DauyspTask1';
  // Generated exercise cards can arrive already translated. Resolve only these
  // voice labels explicitly; the global reverse dictionary serves other tasks.
  const voiceKazakhLabels = new Map([
    'Дауыстап', 'Жай', 'Жәй', 'Сыбырлап', 'ДАУЫСТАП 📢', 'ЖӘЙ 🗣️',
    'СЫБЫРЛАП 🤫', 'Қатты айт!', 'Жәй айт!', 'Сыбырла!',
    'Жәй, қалыпты дауыспен айтыңыз!',
    'Жәй айт — қалыпты, мысалы телефонда!',
    'Жай айт — қалыпты, мысалы телефонда!',
    'Дауыстап айт — қатты, батыл дауыспен!',
    'Сыбырлап айт — тым ақырын, бірақ анық!',
    'Дауыстап, жай, сыбырлап',
    'Дауыс күшін таңдап, жануарлардың дыбысын қайтала!'
  ].map(kk => [ruText[kk], kk]));

  function normalizeLang(lang) {
    return VALID_LANGS.has(lang) ? lang : 'kk';
  }

  function getProfileLang() {
    const saved = localStorage.getItem(PROFILE_LANG_KEY) || localStorage.getItem(SHARED_LOCALE_KEY);
    return normalizeLang(saved);
  }

  function getProfileSpeechLang() {
    return getProfileLang() === 'ru' ? 'ru-RU' : 'kk-KZ';
  }

  function encodeAudioSegment(value) {
    return encodeURIComponent(String(value || ''));
  }

  function addAudioExtensionFallbacks(path) {
    const paths = [path];
    if (/\.mp3$/i.test(path)) {
      paths.push(path.replace(/\.mp3$/i, '.wav'));
    }
    return paths;
  }

  const alippeAudioCache = new Map();
  const failedAlippeAudioPaths = new Set();
  let activeAlippeAudio = null;
  let alippePlaybackId = 0;

  function prepareAlippeAudio(path) {
    if (!alippeAudioCache.has(path)) {
      const audio = new Audio(path);
      audio.preload = 'auto';
      audio.addEventListener('error', () => failedAlippeAudioPaths.add(path));
      alippeAudioCache.set(path, audio);
      audio.load();
    }
    return alippeAudioCache.get(path);
  }

  function playFirstAvailableAudio(paths, fallback) {
    const candidates = [...new Set(paths.filter(Boolean))];
    const playbackId = ++alippePlaybackId;
    if (activeAlippeAudio) {
      activeAlippeAudio.pause();
    }
    let index = 0;

    const playNext = () => {
      if (playbackId !== alippePlaybackId) return;
      let path = candidates[index++];
      while (path && failedAlippeAudioPaths.has(path)) {
        path = candidates[index++];
      }
      if (!path) {
        if (typeof fallback === 'function') fallback();
        return;
      }

      const audio = prepareAlippeAudio(path);
      activeAlippeAudio = audio;
      audio.currentTime = 0;
      audio.play().catch(error => {
        if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') playNext();
      });
    };

    playNext();
  }

  function getRuLetterAudioCandidates(letter) {
    const letterLower = String(letter || '').toLowerCase();
    return [
      ...addAudioExtensionFallbacks(`sounds/ru/Alippe/Alippe_${letterLower}.mp3`),
      ...addAudioExtensionFallbacks(`sounds/ru/letters/letter_${letterLower}.mp3`),
      `sounds/Alippe/Alippe_${letterLower}.mp3`,
      `sounds/letters/letter_${letterLower}.mp3`
    ];
  }

  function getRuWordAudioCandidates(word) {
    const safeWord = encodeAudioSegment(word);
    return [
      ...addAudioExtensionFallbacks(`sounds/ru/Alippe/words/${safeWord}.mp3`),
      `sounds/Alippe/words/${safeWord}.mp3`,
      `sounds/Alippe/words/${word}.mp3`
    ];
  }

  function getDefaultWordAudioCandidates(word) {
    const safeWord = encodeAudioSegment(word);
    const humanVoicePath = typeof window.getKkHumanVoiceoverAudioPath === 'function'
      ? window.getKkHumanVoiceoverAudioPath(word, 'kk-KZ')
      : '';

    return [
      humanVoicePath,
      `sounds/Alippe/words/${safeWord}.mp4`,
      `sounds/Alippe/words/${safeWord}.mp3`,
      `sounds/Alippe/words/${word}.mp3`
    ];
  }

  function normalizeText(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function getDictionaryEntries(dict) {
    if (dictionaryEntryCache.has(dict)) return dictionaryEntryCache.get(dict);

    const entries = Object.entries(dict)
      .filter(([source, target]) => source && target && source !== target && normalizeText(source).length > 2)
      .sort((a, b) => normalizeText(b[0]).length - normalizeText(a[0]).length);

    dictionaryEntryCache.set(dict, entries);
    return entries;
  }

  function splitDecorations(text) {
    let core = String(text || '');
    let leading = '';
    let trailing = '';

    const leadingMatch = core.match(/^((?:\s|[\u200d\ufe0f]|\p{Extended_Pictographic})+)(.+)$/u);
    if (leadingMatch) {
      leading = leadingMatch[1];
      core = leadingMatch[2];
    }

    const trailingMatch = core.match(/^(.+?)((?:\s|[\u200d\ufe0f]|\p{Extended_Pictographic})+)$/u);
    if (trailingMatch) {
      core = trailingMatch[1];
      trailing = trailingMatch[2];
    }

    return { leading, core, trailing };
  }

  function replaceKnownFragments(value, dict) {
    let result = value;

    getDictionaryEntries(dict).forEach(([source, target]) => {
      const normalizedSource = normalizeText(source);
      const normalizedTarget = normalizeText(target);
      if (normalizedTarget.includes(normalizedSource)) {
        return;
      }
      const sourceStartsWithWord = /^[\p{L}\p{N}]/u.test(normalizedSource);
      const sourceEndsWithWord = /[\p{L}\p{N}]$/u.test(normalizedSource);
      const pattern = [
        sourceStartsWithWord ? '(^|[^\\p{L}\\p{N}])' : '',
        escapeRegExp(normalizedSource),
        sourceEndsWithWord ? '(?=$|[^\\p{L}\\p{N}])' : ''
      ].join('');
      const regex = new RegExp(pattern, 'gu');

      result = result.replace(regex, (...args) => {
        const match = args[0];
        const prefix = sourceStartsWithWord ? args[1] || '' : '';
        return prefix + normalizedTarget + match.slice(prefix.length + normalizedSource.length);
      });
    });

    return result !== value ? result : '';
  }

  function applyWhitespace(original, translated) {
    const leading = String(original).match(/^\s*/)?.[0] || '';
    const trailing = String(original).match(/\s*$/)?.[0] || '';
    return leading + translated + trailing;
  }

  function translateString(value, lang) {
    const normalized = normalizeText(value);
    if (!normalized) return value;
    const dict = lang === 'ru' ? ruText : kkText;
    const cache = translationCache[lang];
    if (cache.has(normalized)) return applyWhitespace(value, cache.get(normalized));

    let translated = dict[normalized];

    if (!translated) {
      const decorated = splitDecorations(normalized);
      const coreTranslated = dict[decorated.core];
      if (coreTranslated) {
        translated = decorated.leading + coreTranslated + decorated.trailing;
      }
    }

    if (!translated) {
      translated = replaceKnownFragments(normalized, dict);
    }

    if (translated) {
      cache.set(normalized, translated);
      return applyWhitespace(value, translated);
    }

    cache.set(normalized, normalized);
    return value;
  }

  function shouldSkipNode(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    return Boolean(parent.closest('script, style, svg, audio, video, canvas, code, pre, [translate="no"], [data-i18n-managed]'));
  }

  function translateVoiceValue(owner, key, current, lang) {
    const element = owner.nodeType === Node.TEXT_NODE ? owner.parentElement : owner;
    if (!element?.closest(voiceTranslationScope)) return translateString(current, lang);

    let values = voiceSourceText.get(owner);
    if (!values) { values = new Map(); voiceSourceText.set(owner, values); }
    let entry = values.get(key);
    // External exercise updates may reuse a node for a different prompt. Only retain
    // its source while the current value is one we most recently rendered.
    if (!entry || current !== entry.rendered) {
      const normalized = normalizeText(current);
      const decorated = splitDecorations(normalized);
      const core = decorated.core;
      const canonical = voiceKazakhLabels.get(normalized) ||
        (voiceKazakhLabels.has(core) ? decorated.leading + voiceKazakhLabels.get(core) + decorated.trailing : '');
      const isKazakh = Boolean(canonical) || Object.hasOwn(ruText, normalized) || Object.hasOwn(ruText, core);
      entry = { source: canonical ? applyWhitespace(current, canonical) : current, isKazakh, rendered: current };
      values.set(key, entry);
    }
    const next = lang === 'kk' && entry.isKazakh
      ? entry.source
      : translateString(entry.source, lang);
    entry.rendered = next;
    return next;
  }

  function translateDom(root, lang) {
    const container = root || document.body;
    if (!container) return;

    const textRoot = container.nodeType === Node.TEXT_NODE ? container.parentNode : container;
    const walker = document.createTreeWalker(textRoot, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (shouldSkipNode(node)) return NodeFilter.FILTER_REJECT;
        return normalizeText(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach(node => {
      const next = translateVoiceValue(node, 'text', node.nodeValue, lang);
      if (next !== node.nodeValue) node.nodeValue = next;
    });

    const elementRoot = container.nodeType === Node.ELEMENT_NODE ? container : document.body;
    const elements = elementRoot.querySelectorAll
      ? elementRoot.querySelectorAll('[placeholder], [aria-label], [title], input[type="button"], input[type="submit"]')
      : [];

    elements.forEach(element => {
      if (element.closest('[translate="no"], [data-i18n-managed]')) return;
      ['placeholder', 'aria-label', 'title'].forEach(attr => {
        if (!element.hasAttribute(attr)) return;
        const current = element.getAttribute(attr);
        const next = translateVoiceValue(element, attr, current, lang);
        if (next !== current) element.setAttribute(attr, next);
      });

      if ((element.type === 'button' || element.type === 'submit') && element.value) {
        const next = translateVoiceValue(element, 'value', element.value, lang);
        if (next !== element.value) element.value = next;
      }
    });
  }

  // Language names are shown in the currently selected interface language.
  const LANGUAGE_NAMES = {
    kk: { kk: 'Қазақша', ru: 'Орысша' },
    ru: { kk: 'Казахский', ru: 'Русский' }
  };

  function syncProfileLangButtons(lang) {
    const names = LANGUAGE_NAMES[lang] || LANGUAGE_NAMES.kk;
    document.querySelectorAll('.profile-lang-btn').forEach(btn => {
      btn.classList.remove('active');
      const name = names[btn.dataset.lang];
      if (name && btn.textContent !== name) btn.textContent = name;
    });
    document.querySelectorAll(`.profile-lang-btn[data-lang="${lang}"]`).forEach(btn => {
      btn.classList.add('active');
    });
  }

  function renderAlippeGrid(grid, itemData) {
    const item = document.createElement('div');
    item.className = 'alippe-item';
    item.style.padding = '4px';
    item.style.gap = '2px';

    const iconDiv = document.createElement('div');
    iconDiv.textContent = itemData.icon;
    iconDiv.style.fontSize = '24px';
    iconDiv.style.lineHeight = '1.2';

    const letterDiv = document.createElement('div');
    letterDiv.textContent = itemData.letter;
    letterDiv.style.fontSize = '18px';
    letterDiv.style.fontWeight = 'bold';
    letterDiv.style.color = '#155724';

    const wordDiv = document.createElement('div');
    wordDiv.textContent = itemData.word;
    wordDiv.className = 'alippe-word';
    wordDiv.style.fontSize = '10px';
    wordDiv.style.color = '#333';
    wordDiv.style.marginTop = '0px';

    item.appendChild(iconDiv);
    item.appendChild(letterDiv);
    item.appendChild(wordDiv);

    const audioCandidates = getProfileLang() === 'ru'
      ? getRuWordAudioCandidates(itemData.word)
      : [`sounds/Alippe/Alippe_${itemData.letter.toLowerCase()}.mp3`];
    prepareAlippeAudio(audioCandidates[0]);

    item.onclick = () => {
      item.style.transform = 'scale(0.95)';
      setTimeout(() => { item.style.transform = 'scale(1)'; }, 150);

      if (typeof window.showWordOnRightPanel === 'function') {
        window.showWordOnRightPanel(itemData);
      }
      document.querySelectorAll('.alippe-item').forEach(i => i.classList.remove('expanded'));
      item.classList.add('expanded');

      if (getProfileLang() === 'ru') {
        window.playAlippeWordSound(itemData.letter, itemData.word);
      } else if (typeof window.playAlippeSoundLocal === 'function') {
        window.playAlippeSoundLocal(itemData.letter);
      }
    };

    grid.appendChild(item);
  }

  window.initAlippeLocal = function initAlippeLocal() {
    const activeScreen = document.querySelector('.screen.active');
    const grids = (activeScreen || document).querySelectorAll('.alippe-grid');
    if (grids.length === 0) return;

    const lang = getProfileLang();
    const data = lang === 'ru' ? ruAlippeData : kkAlippeData;
    document.querySelectorAll('.alippe-header').forEach(header => {
      header.textContent = lang === 'ru' ? 'Азбука' : 'Әліппе';
    });

    grids.forEach(grid => {
      if (grid.dataset.alippeReady === lang) return;

      const fragment = document.createDocumentFragment();
      data.forEach(itemData => renderAlippeGrid(fragment, itemData));
      grid.replaceChildren(fragment);
      grid.dataset.alippeReady = lang;
    });
  };

  window.playAlippeWordSound = function playAlippeWordSound(letter, word) {
    if (word) {
      const candidates = getProfileLang() === 'ru'
        ? getRuWordAudioCandidates(word)
        : getDefaultWordAudioCandidates(word);

      playFirstAvailableAudio(candidates, () => {
        if (typeof window.playAlippeSoundLocal === 'function') {
          window.playAlippeSoundLocal(letter);
        }
      });
      return;
    }

    if (typeof window.playAlippeSoundLocal === 'function') {
      window.playAlippeSoundLocal(letter);
    }
  };

  window.playAlippeSoundLocal = function playAlippeSoundLocalWithProfileAudio(letter) {
    const letterLower = String(letter || '').toLowerCase();
    const candidates = getProfileLang() === 'ru'
      ? getRuLetterAudioCandidates(letter)
      : [`sounds/Alippe/Alippe_${letterLower}.mp3`, `sounds/letters/letter_${letterLower}.mp3`];
    playFirstAvailableAudio(candidates);
  };

  function queueTranslateRoot(root) {
    if (isApplyingLanguage || !root) return;

    const element = root.nodeType === Node.TEXT_NODE
      ? root.parentElement
      : root.nodeType === Node.ELEMENT_NODE
        ? root
        : null;

    if (!element || !document.body || !document.body.contains(element)) {
      return;
    }

    queuedTranslateRoots.add(element);
    if (queuedTranslateFrame) return;

    queuedTranslateFrame = window.requestAnimationFrame(() => {
      queuedTranslateFrame = 0;
      const roots = Array.from(queuedTranslateRoots);
      queuedTranslateRoots.clear();
      if (!roots.length) return;

      const hasBody = roots.some(root => root === document.body);
      const filteredRoots = hasBody
        ? [document.body]
        : roots.filter((root, index) =>
          roots.indexOf(root) === index &&
          !roots.some(other => other !== root && other.contains(root))
        );

      isApplyingLanguage = true;
      filteredRoots.forEach(root => translateDom(root, getProfileLang()));
      isApplyingLanguage = false;
    });
  }

  function applyProfileLanguage(lang, options = {}) {
    const nextLang = normalizeLang(lang || getProfileLang());

    localStorage.setItem(PROFILE_LANG_KEY, nextLang);
    localStorage.setItem(SHARED_LOCALE_KEY, nextLang);
    document.documentElement.lang = nextLang;
    document.title = nextLang === 'ru' ? '🎧 Волшебный мир звуков' : '🎧 Сиқырлы Дыбыстар Әлемі';
    syncProfileLangButtons(nextLang);

    if (options.refreshAlippe) {
      const popup = document.getElementById('alippeWordDisplay');
      if (popup) popup.remove();
      window.initAlippeLocal();
    }

    isApplyingLanguage = true;
    translateDom(options.root || document.body, nextLang);
    isApplyingLanguage = false;

    window.dispatchEvent(new CustomEvent('profile-language-change', { detail: { lang: nextLang } }));
  }

  window.applyProfileLanguage = applyProfileLanguage;
  window.getProfileLang = getProfileLang;
  window.getProfileSpeechLang = getProfileSpeechLang;
  window.translateProfileText = function translateProfileText(value, lang) {
    return translateString(value, normalizeLang(lang || getProfileLang()));
  };

  window.setLangProfile = function setLangProfile(lang) {
    applyProfileLanguage(lang, { refreshAlippe: true });
  };

  if (typeof window.showScreen === 'function') {
    const originalShowScreen = window.showScreen;
    window.showScreen = function showScreenWithLanguage(screenId) {
      originalShowScreen(screenId);
      setTimeout(() => {
        applyProfileLanguage(getProfileLang(), {
          root: document.getElementById(screenId) || document.body
        });
      }, 80);
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyProfileLanguage(getProfileLang(), { refreshAlippe: true });

    observer = new MutationObserver((mutations) => {
      if (isApplyingLanguage) return;

      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => queueTranslateRoot(node));
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });
})();
