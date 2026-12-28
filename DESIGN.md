---
name: Edu CoreX — Visible Sound
description: One calm paper world where sound is drawn as rings spreading from a single sun-yellow source, the thing a child should press now.
colors:
  sun: "#ffc233"
  sun-deep: "#e9a400"
  wave: "#2f5bea"
  wave-soft: "#dbe4ff"
  mint: "#12805d"
  mint-fill: "#d5f5e8"
  berry: "#c42f55"
  berry-fill: "#ffe0e8"
  ink: "#1b2559"
  ink-soft: "#4a5486"
  paper: "#f3f6ff"
  surface: "#ffffff"
  surface-2: "#e8eeff"
  line: "#cfd8f4"
  line-strong: "#93a5e2"
  evening-paper: "#111a3d"
  evening-surface: "#1b2552"
  evening-surface-2: "#253066"
  evening-ink: "#eef2ff"
  evening-wave: "#8aa8ff"
  vowel-red: "#c62828"
  consonant-blue: "#1565c0"
typography:
  display:
    fontFamily: "'Rubik Variable', 'Rubik', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 5.2vw, 3.815rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Rubik Variable', 'Rubik', 'Segoe UI', system-ui, sans-serif"
    fontSize: "2.441rem"
    fontWeight: 650
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Andika', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.563rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "'Andika', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  body-app:
    fontFamily: "'Andika', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.33
  label:
    fontFamily: "'Andika', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.2
  numeral:
    fontFamily: "'Rubik Variable', 'Rubik', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1
rounded:
  link: "12px"
  tile: "18px"
  panel: "22px"
  control: "999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "16px"
  lg: "24px"
  xl: "48px"
components:
  button-sun:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 1.6rem"
    height: "52px"
  button-wave:
    backgroundColor: "{colors.wave}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 1.4rem"
    height: "52px"
  sound-source:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "172px"
  sound-source-disabled:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.control}"
  answer-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
  answer-tile-correct:
    backgroundColor: "{colors.mint-fill}"
    textColor: "{colors.mint}"
    rounded: "{rounded.tile}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  orbit-caption:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
  lang-toggle-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "36px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "44px"
---

# Design System: Edu CoreX — Visible Sound

## Overview

**Creative North Star: "Visible Sound" («Видимый звук» / «Көзге көрінетін дыбыс»)**

A child who hears poorly has to *see* sound. The whole system grows from one image: concentric rings spreading out from a single source. On every screen that source is a sun-yellow disc, the one thing the child should press now. Everything around it is calm: an even, cool "paper" ground, deep blue-navy ink, and thin rings carrying the menu items, answers or site sections like stations on a ripple. When a recording plays, the source pulses, so the sound becomes visible motion.

The same world covers the whole platform, which opens at `/` on the menu (a flat list of tasks), then answer orbits and exercise panels. The practice theme changes only appearance, never geometry: element positions are test contracts. Controls feel like **pressable toys**. They are chunky pills and discs with a hard bottom shadow that sinks when tapped, and they stay physical without getting loud. The dark theme is a deep evening blue, not black, so panels still read as paper.

The system replaced an earlier glassmorphism look (photo background, frosted panels, candy gradients, glows, sun rays), and that look is a confirmed anti-reference.

**Key Characteristics:**
- One sun-yellow "press now" source per screen, with rings spreading from it.
- Flat paper panels with a soft lift. Solid, never frosted.
- Pill and disc controls with a hard, sinking press shadow.
- Two faces: chunky Rubik for display and numbers, Andika (built for early readers) for everything a child reads.
- Colour carries meaning: sun = act now, wave = listen or interact, mint = correct, berry = try again.
- Motion only when it means something: one ripple on load, a pulse while sound plays.

## Colors

A cool paper-and-ink palette with one warm sun. Colour here is a vocabulary the child learns, not decoration.

### Primary
- **Sun Yellow** (`sun`): the one "press now" colour. Used for the centre of every answer orbit, the "Далее/Келесі" button once an answer is right, and the "Слушай" cue in rhythm. Text on it is always ink (`#1b2559`), in both themes.
- **Sun Deep** (`sun-deep`): only the hard press shadow under sun elements.

### Secondary
- **Listening Wave Blue** (`wave`): listening and ordinary interaction: `.btn` buttons, links, focus rings, hover borders, selected letter circles. In dark theme it lightens to `evening-wave`.
- **Wave Mist** (`wave-soft`): the halo ring around the sun source, and quiet selection fills.

### Tertiary
- **Correct Mint** (`mint` / `mint-fill`): correct answers and progress. The fill is behind, the text-safe mint is on top.
- **Try-Again Berry** (`berry` / `berry-fill`): a wrong answer. It is a different colour, not a punishment: no shaking red, no alarm icons.

### Neutral
- **Ink Navy** (`ink`): all text, outlines and the active language pill. **Ink Soft** (`ink-soft`, 7.2:1 on paper) for secondary text.
- **Cool Paper** (`paper`): the page ground. **Surface White** (`surface`): panels and tiles. **Quiet Fill** (`surface-2`): hover and disabled fills.
- **Ring Line** (`line`): borders and sound rings. **Pressable Line** (`line-strong`): borders of things you can press or drag.
- **Evening Blue** (`evening-paper`, `evening-surface`, `evening-surface-2`, `evening-ink`): the dark theme. It is overridden on `body.theme-dark`, so modules never need their own dark colour rules.

### Pedagogical coding (fixed)
- **Vowel Red** (`vowel-red`, dark `#ff9292`) and **Consonant Blue** (`consonant-blue`, dark `#8ec5ff`) in reading and frog exercises. They belong to the teaching method, not the brand, and must not be retuned to the palette.

### New palette (from Figma «EduCorex · Redesign»)
The menu and every exercise use it. While the menu or an element with the class `exercise` is on screen, `theme/edu-tokens.css` gives the shared `--sv-*` tokens these values, so buttons, dialogs and focus rings follow.

| Token | Light | Dark |
|---|---|---|
| `paper` / `surface` | `#faf9f6` / `#ffffff` | `#16142a` / `#211e3a` |
| `ink` / `ink-soft` | `#26263f` / `#66677c` | `#f3f1fb` / `#b9b5d0` |
| `wave` (action, current item) | `#6550c7` | `#b8a8ff` |
| `wave-soft` / `wave-ink` (text on it) | `#eee9fa` / `#503aa6` | `#38315f` / `#d8ceff` |
| `line` | `#e9e6ef` | `#3c3860` |
| `mint` / `mint-fill` (correct) | `#28674c` / `#e7f3ec` | `#93dbb9` / `#1d3b31` |
| `berry` / `berry-fill` (try again) | `#a8324f` / `#fdeaee` | `#ffa3b6` / `#47212e` |

In the menu, Nunito replaces Rubik for titles and controls; task names stay in Andika. Cards have a 24px radius, a 1px border and no press shadow. Each task has its own picture: do not repeat one inside a module. `index.html` paints the first frame in the menu's `paper`.

### Answer exercises
`exercise/ExerciseFrame.tsx` holds the shared parts: the bar (back, progress), the round sound button, the hint with the companion and the answer label; `exercise/exercise.css` styles them. There is no sun here: the sound button is brand purple.

- **The sound button shows its state.** Filled: not heard yet. Moving rings: playing. White with an outline: heard, can be replayed.
- **Answers are cards in a grid,** not an orbit. Up to four in a row, two on phones; handwritten numbers always five.
- **Instrument cards («Аспаптар», all classes) carry a drawing** (`exercise/InstrumentAnswer.tsx`): the instrument on a soft spot of its own colour with two notes, a thin divider and the name in a row; a card narrower than 270px stacks them. Drawings are `public/original/images/instruments/<id>.svg`, neck to the upper right, so a new instrument needs one.
- **Answers open with the sound.** The child may answer while the recording plays; the answer stops it. Before the first listen they are locked: pale, and a line with a lock says how to open them.
- **State is never colour alone.** Correct adds a tick, wrong adds a «try again» arrow.
- **The verdict appears in place, never in a window.** The heading, the chosen card and the bottom bar change; the child presses «Келесі» or «Қайталап көр». Nothing moves on by itself.
- **No scrolling.** The page is one screen: bar, task, bottom bar. `ExerciseMain` sizes its parts from the free height and, when a long task still does not fit, shrinks it step by step (`--fit`, not below 0.6). Extra tools open over the task as a sheet. `e2e/exercise-fit.spec.ts` checks every lesson on five screen sizes.
- **Two buttons in the bottom bar** (for example «Барлығын тыңдау» and «Келесі»): the main one stays right and filled, the other is outlined. On phones they take the whole bar and the tip is only read aloud by a screen reader.
- **The alphabet opens as a sheet** (`exercise/AlphabetSheet.tsx`), beside the choice of a set. A letter opens as a card above it.
- **A letter opens as one card everywhere** (`reading/letterCard.css`): over the menu and over a task, with arrows to the letters beside it.
- **Reading («Буындап оқу», words, sentences) has no answers.** Examples and the child's own text are above, the text to read is in the card, the part that a row adds is highlighted. On phones the examples are one row that scrolls sideways.
- **What only a teacher needs is in a sheet** («Баптау» in «Бір тыныспен оқу»: own syllable, number of rows). The child sees the syllables, the pyramid and one button.
- **One button starts and stops a recording** («Мәтін оқу»). Afterwards the teacher's button becomes the main one, and it opens once the recording was heard to the end.
- **One word at a time** («Оқы және белгіле»): the frog, the word and a drop under every read syllable. The bar counts the words. All words lie in one place, so the card never changes its size.
- **A rhythm is shown on two strips** («Ырғақты қайталау»): the sample and the child's own beats. Pads are answer cards; each instrument keeps its own shape and colour, so the task also works without sound.
- **Touch targets keep 44px** when a task is shrunk: divide the size by `var(--fit, 1)`, as the set buttons do.
- The bottom bar of `PracticeNotices.tsx` remains only behind the public `showReward` / `showWrongAnswer`; no exercise calls it.
- A letter, syllable or number is the picture itself: no emoji beside it.

### Named Rules
**The One Sun Rule.** Each screen has exactly one sun-yellow thing: the action the child should take now. When a second one appears, one of them is wrong.

**The Meaning-Not-Mood Rule.** Wave, mint and berry each mean one thing (listen/interact, correct, try again). Never use them as decoration.

## Typography

**Display Font:** Rubik Variable (with Segoe UI, system-ui)
**Body Font:** Andika (with Segoe UI, system-ui)

**Character:** Rubik is chunky, softly rounded and confident. It gives the brand its voice in headlines, grade numbers and coins. Andika is SIL's typeface for early readers (single-storey а, clearly different б/д). It carries every letter a child actually reads. Both are bundled through `@fontsource` for offline native builds, and both cover Kazakh Cyrillic (Ә Ғ Қ Ң Ө Ұ Ү Һ І).

### Hierarchy
- **Display** (Rubik 700, `clamp(2.4rem, 5.2vw, 3.815rem)`, line-height 1.02, -0.025em): reserved for large display titles.
- **Headline** (Rubik 650, 2.441rem, 1.12, -0.01em, balanced): section headings (h1/h2) and the app's welcome header.
- **Title** (Andika 700, ~1.563rem, 1.25): h3/h4 on the site, and *all* exercise headings in the app.
- **Body** (Andika 400, 1.0625rem, 1.55, pretty wrapping): long prose; lead text steps up to 1.25rem. In exercises, body is 1rem at line-height **1.33**. That value is pinned because e2e tests measure where controls land on short screens.
- **Label** (Andika 700, 0.8125–0.875rem): nav links, orbit captions, language pills, chips.
- **Numeral** (Rubik 700): grade numbers on the class picker, coins, page counters.

The scale is a major third (~1.25): `--sv-step--1` 0.8rem through `--sv-step-5`.

### Named Rules
**The Readers-Read-Andika Rule.** Anything inside an exercise (headings, centre-disc labels, answers, letters) is set in Andika. A display face set in exercises wraps long Kazakh words and pushes the task below the fold on phones.

**The Whole-Word Rule.** Centre-disc and caption labels never break inside a word (`overflow-wrap: normal; word-break: normal`). Shrink the size with `cqw` instead.

## Layout

- **Radial, centred.** The main spatial model is a circle: a centre source with items placed on concentric rings (answer orbits). The menu is the exception: it is a plain grid, so that every task is visible at once. The ring spacing scales with the container (`--sv-rings-gap: clamp(30px, 9cqw, 64px)`).
- **Site header:** sticky, 68px tall, translucent paper with a 10px blur. Full links appear only from 1440px wide; below that a menu button takes over. Under 380px the brand collapses to its mark.
- **Practice app:** fixed control column at top right (theme switch, language, profile, coins), screen content centred, and actions in a row under the orbit. Geometry belongs to the legacy CSS and is a test contract, so the theme layer does not move it.
- **Touch targets:** at least 44px; primary pills are 52px.

## Elevation & Depth

A hybrid that leans flat. Panels are flat paper lifted by one soft, ink-tinted shadow. Pressable things carry a *hard*, zero-blur bottom shadow that reads as physical thickness. Depth means "you can press this", not atmosphere.

### Shadow Vocabulary
- **Paper lift** (`box-shadow: 0 1px 0 rgba(27,37,89,.06), 0 10px 30px -12px rgba(27,37,89,.22)`): panels, task boxes, cards, modals, grade discs, letter circles. In dark theme: `0 1px 0 rgba(0,0,0,.2), 0 14px 34px -14px rgba(0,0,0,.6)`.
- **Sun press** (`box-shadow: 0 4px 0 #e9a400`): sun CTAs. The source disc uses `0 6px 0` plus a 12px wave-soft halo ring.
- **Wave press** (`box-shadow: 0 3px 0 color-mix(in srgb, var(--sv-wave) 60%, #000)`): `.btn`.
- **Focus** (`0 0 0 3px paper, 0 0 0 6px wave`, or a 3px wave outline offset 3px): every focusable element.

### Named Rules
**The Press-Means-Depth Rule.** A hard bottom shadow promises a press. On hover it grows by 1px (lift); on press the element sinks (shadow shrinks to 1–2px, `translateY` 2–3px). Disabled controls lose the shadow completely.

**The No-Frost Rule.** No `backdrop-filter` on content panels. The sticky site header is the only translucent surface.

## Shapes

Round things are sound; panels are calm rectangles. Controls, sources, grade discs, letter circles and captions are fully round pills or discs (999px / 50%). Panels use soft 22px corners and answer tiles 18px. Rings are 2px lines in `--sv-ring` (wave at 16% alpha) drawn with a repeating radial gradient that fades into paper at the edge. Borders are 1px `line` on panels and 2px `line` on pressable outlines, turning wave on hover.

## Components

### Buttons
Pressable toys: chunky, rounded, physical, with calm colours.
- **Shape:** full pill (999px), 52px tall for primary actions (44px small).
- **Sun (start / next):** sun fill, ink text, Andika 700, sun-press shadow. Hover lifts 1px; active sinks 3px.
- **Wave (`.btn`):** wave fill, white text, Andika 700, wave-press shadow.
- **Quiet / secondary (back, restart):** transparent with a 2px `line` border and ink text. Hover turns the border wave (site) or ink-soft (app). No shadow, so it never competes with the task.
- **Success:** mint fill with mint-press shadow (dark ink text in the dark theme).
- **Disabled:** opacity 0.45, no shadow, no transform.

### Sound Source (signature)
The sun disc at the centre of every answer orbit.
- Sun fill, ink Andika 700 label sized `clamp(14px, 3.9cqw, 25px)`, a 6px sun-deep press shadow and a 12px wave-soft halo ring.
- Hover widens the halo to 18px; active presses the shadow to 2px.
- **Playing** (`.highlight`, `[aria-busy="true"]`): pulses, with the halo expanding from 10px to 26px and fading over 1.4s. This is the visual sign that sound is playing.
- **Disabled:** quiet-fill disc with ink-soft text, halo only.

### Radial Items & Orbit Answers
- Icon or picture sits on the ring with a white pill caption below it (1px line border, Andika 700). Hover turns the caption border and text wave.
- Grade discs on the class picker are white circles with a 2px line border, the paper-lift shadow and an Rubik numeral.
- Selected answer (`aria-pressed`): caption takes the wave or mint fill.
- Locked answers (before the recording has finished) show at opacity 0.55 with a default cursor.

### Answer Tiles & Letter Circles
- **Tiles:** white, 2px line border, no shadow. Hover turns the border wave; selected turns mint-fill with a mint border and text.
- **Letter circles:** white discs, 2px line border, paper lift, Andika. Hover turns the border wave; selected is solid wave with white text.

### Cards / Containers
- **Corner Style:** 22px (panels, modals); 18px tiles.
- **Background:** surface white on paper, or evening surface in the dark theme.
- **Shadow Strategy:** paper lift (see Elevation).
- **Border:** 1px `line`; cards hover to wave when clickable.
- **Modal scrim:** `rgba(17, 26, 61, .55)` (evening blue, not black).

### Feedback
- Text feedback in Andika: mint for correct, berry for try again, ink for neutral. No shake, no red flash.

### Navigation
- **Site links:** Andika 700 0.875rem in ink-soft, 44px tall. Hover gives ink on quiet fill. The current page gets ink text and a 3px sun underline.
- **Language toggle:** a pill track with a 2px line border. The active pill is solid ink with paper text (ҚАЗ / РУС).
- **Icon buttons:** 44px circles with a 2px line border that turns wave on hover.
- **Brand mark:** a 30px sun dot with two wave rings, the sound field in miniature.
- **Coins:** a sun token with ink Rubik numerals and a sun outline pill.

## Do's and Don'ts

### Do:
- **Do** give each screen exactly one sun-yellow element: the action the child should take now (The One Sun Rule).
- **Do** always put ink text (`#1b2559`) on sun, in both themes.
- **Do** style new app UI through `var(--sv-*)` tokens. If an old ID selector wins over the theme, add the rule to `sound-theme.css` under `html body:not(#sv-a):not(#sv-b)` rather than raising specificity some other way.
- **Do** show audio state visually: pulse the source while a recording plays, and dim answers to 0.55 until it finishes.
- **Do** set everything a child reads in Andika, and keep Rubik for headings, numerals and the brand.
- **Do** keep the vowel-red / consonant-blue coding exactly as it is.
- **Do** respect `prefers-reduced-motion`. The token file already collapses animations and transitions.
- **Do** keep the app's line-height at 1.33 and change only appearance in the practice theme. Never change geometry that e2e tests measure.

### Don't:
- **Don't** bring back the old glassmorphism look: no photo backgrounds, no frosted panels, no candy or neon gradients, no glows, no sun rays around menu items.
- **Don't** use all-caps labels, neon glows or white text on light backgrounds.
- **Don't** use pure black for the dark theme. It is evening blue (`#111a3d`).
- **Don't** use berry as an alarm. A wrong answer is just another colour plus a free retry.
- **Don't** animate for decoration. Allowed motion is one ring ripple when the home screen loads, a short fade-in of the tasks when another menu section opens, the source pulse while sound plays, and button press feedback. Nothing orbits.
- **Don't** load fonts from Google Fonts or any CDN. Everything ships bundled for offline use.
- **Don't** break a Kazakh word across lines inside a disc or caption.
