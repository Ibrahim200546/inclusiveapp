# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Edu CoreX — an interactive learning app for children with hearing and speech impairments (Kazakh-first, with Russian). Game-style listening, articulation, reading and voice exercises for a preparatory group and grades 1–4. One web codebase ships as a website (Vercel / Docker), an Android/iOS app (Capacitor, with Capgo OTA updates) and a Windows desktop app (Electron).

The UI text and most docs are in Kazakh/Russian. Keep both locales (`kk`, `ru`) working when you change user-facing text.

## Commands

```sh
npm run dev            # Vite dev server on http://localhost:8080
npm run build          # production build into dist/
npm run lint           # ESLint
npx tsc -b --noEmit    # type check (CI runs this; the build does not type-check)
npm test               # Vitest unit tests (jsdom), src/**/*.{test,spec}.{ts,tsx}
npm run test:watch
npx vitest run src/features/practice/audio/ttsClient.test.ts   # single unit test file
npm run test:ui        # Playwright e2e (starts its own Vite server, uses installed Chrome)
npm run test:ui -- e2e/practice-frog.spec.ts                  # single e2e spec
npm run test:ui -- e2e/practice-frog.spec.ts -g "test name"   # single e2e test
```

CI (`.github/workflows/verify-ui.yml`) runs: build → lint → `tsc -b --noEmit` → `npm test` → `npm run test:ui`.

Running e2e against the production build (PowerShell). Playwright then starts `server/production-server.mjs` instead of Vite:

```powershell
npm run build
$env:UI_TEST_PRODUCTION = '1'; $env:UI_TEST_PORT = '8387'
npm run test:ui -- e2e/practice-react.spec.ts e2e/ui.spec.ts
Remove-Item Env:UI_TEST_PRODUCTION; Remove-Item Env:UI_TEST_PORT
```

`docs/REACT_MIGRATION.md` (section "Проверки") lists which e2e specs cover which exercise. Use it to choose the specs to run after a change.

Platform builds: `npm run android:sync`, `npm run ios:sync`, `npm run electron:dev`, `npm run dist:win`.

## Architecture

### One Vite entry point

`index.html` (served at `/`) → `src/features/practice/main.tsx`. `/` opens the menu: the class switch, its modules and every task of the open module on one screen (`menu/MenuScreen.tsx`); there is no separate landing site and no sign-in. `index.html` also paints the first frame in the menu's page colour (light or dark, from `localStorage.theme`) before any stylesheet or script loads. It sets `<base href="/original/">`, because learning content names images and audio relative to `public/original/` (`assets/…`, `sounds/…`); keep it unless every such path becomes absolute.

`public/original/index2.html` is only a redirect from the old address to `/` (keeps `?query` and `#hash`) for old links and native apps that restore the last URL. `public/original/tasks/*.html` redirect to `/?exercise=…`. Do not add UI to them.

### Practice app (`src/features/practice/`)

The practice app was moved from classic scripts to React (see `docs/REACT_MIGRATION.md`). Its structure follows from that history:

- **Single React root, screens as portals.** `PracticeShell.tsx` renders the `.screen` containers and shared `<audio>` elements. `PracticeApp.tsx` portals each feature component into its container. Existing element IDs and CSS classes are visual and test contracts, so keep them.
- **Navigation** (`navigation/screenNavigator.ts`) owns `window.showScreen`. Assigning to it again throws. Modules register lifecycle hooks (`leave` → `prepare` → switch → `enter`) instead of wrapping it. React reads the active screen through `useActiveScreen()` / `useSyncExternalStore`. Unknown screen IDs throw before any side effects.
- **`runtime/`** contains adapters that install public/global APIs (`showScreen`, audio stop, rewards, etc.) for each feature. It is not a second UI. Do not add DOM renderers, `innerHTML` UI or inline handlers. All markup belongs to React.
- **Feature folders** (`train/`, `frog/`, `vowels/`, `curriculum/`, `learning/`, `choiceExercises/`, …) each hold their own TypeScript state/session module plus React components. Shared listening session logic is in `learning/session.ts`. Curriculum session logic is in `curriculum/session.ts`. `exercise/` holds the frame of the exercises in the new design (bar, sound button, answer cards, alphabet sheet, styles); `DESIGN.md` lists which exercises use it. The 21 simpler exercises share `choiceExercises/` (content/store/playback/`ChoicePractice.tsx`).
- **Lessons and catalog:** `menus/catalog.ts` sorts lessons and activities of every class into modules and topics; the one menu (`#curriculumCatalog`) is built from it. The ids of the former menus (`levelsScreen`, `grade3Menu`, `grade0SoundsMenu`, …) stay valid for `showScreen`: `menus/screens.ts` maps them to this menu, and `gradeNMenu` also selects the class. `menus/menuMemory.ts` remembers the class and module on the device. Lesson titles are Kazakh; their Russian names are in `menus/lessonTitles.ts`. Small standalone lessons live in `lessons/` and `soundQuiz/`; `components/Lessons.tsx` mounts one only while its screen is active. `learning/taskState.ts` stores per-task progress on the device.
- **Audio** (`audio/`): `runtime.ts` owns global stop, TTS, preload and SFX. `mediaCoordinator.ts` keeps one active learning recording, so a new one stops the previous one. `ttsClient.ts` plays only recordings from the local kk/ru voice maps; text without a recording returns `not_recorded`. `preloader.ts` downloads from the same origin only and has a size/count budget.
- **Cleanup invariant:** on exit, every exercise must release timers, subscriptions, playback, microphone streams and blob URLs. A late async result must never change the next screen. Tests check this.
- **Pedagogical invariants** checked by tests: answers open as soon as the recording starts (an answer stops it) and stay locked before it, after an error or after an interruption; a wrong answer allows a retry; a correct answer gives exactly one reward.
- **Data:** learning content and audio maps are in `features/practice/data/` and bundled by Vite (split into the `curriculum-content` / `practice-audio-data` chunks). Static images, audio, ONNX/WASM phoneme models, CSS and workers stay in `public/original/` at their legacy URLs.
- **Locale:** `locale/` holds the dictionary and language state. Components render their own translations. There is no global DOM translator.

### Speech / phoneme model

Microphone exercises (train, voice presence, etc.) run a local phoneme model in a worker (`public/original/js/phoneme-worker.js`, models under `public/original/models/`). The dev server serves these `.wasm`/`.onnx` files through a custom middleware. `e2e/fixtures.ts` replaces the worker with a stub, so passing UI tests do **not** prove real model inference. Import `test`/`expect` from `./fixtures` in e2e specs.

### No backend

The project has no server-side code: no API routes, no accounts, no database. Do not add network calls to an own backend. The learner is always a guest; progress lives in `localStorage`. There are no coins. All exercises use the `exercise/` frame: they show the verdict in place (`data-result`), without a dialog, and must fit the screen without scrolling. `rewards/runtime.ts` keeps the shared praise and «Қате / Ошибка» notices behind `showReward` / `showWrongAnswer`; no exercise calls them now. `server/production-server.mjs` only serves `dist/` (used by Docker and production-mode e2e).

### Content tooling

`tools/*.mjs` generate and verify curriculum content and audio, e.g. `tools/build-curriculum-content.mjs` and `tools/verify-production-learning-assets.mjs` (run after `npm run build`). Curriculum generation reads drafts from `docs/trello-verification/` and will not run unless `content-approval.json` has `approvedBy: "user"`. Do not set that approval yourself.

## Conventions

- Path alias `@/` → `src/`. TypeScript runs in non-strict mode (`strict: false`, `strictNullChecks: false`).
- `public/original` is excluded from ESLint.
- `dist/`, `test-results*/` and `release/` are build outputs.
