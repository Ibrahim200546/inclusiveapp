# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

One web codebase ships as a website (Vercel / Docker), Android/iOS apps (Capacitor wrapper, Capgo OTA updates) and a Windows desktop app (Electron). The wrappers do not make the design language native.

## Users

Two primary settings carry equal weight, so every exercise must work with an adult present and without one:

- **Guided session:** a special-education teacher or speech therapist (сурдопедагог, логопед, мұғалім) runs the session in class or a therapy room. The child does the exercises on a tablet or PC.
- **Home practice:** the child practises alone or with a parent, reinforcing what was done in class.

The children have hearing and/or speech impairments and are in the preparatory group (0-сынып) or grades 1–4. Many are pre-readers or early readers.

Secondary audiences: teachers preparing and organising lessons, and parents learning about the program and following the child's progress.

## Product Purpose

The product develops auditory perception and correct pronunciation through game-style exercises: telling sounds apart (speech vs. non-speech, loud/quiet, long/short, direction), recognising syllables, words and sentences, and articulating sounds, syllables and words with correct stress and intonation. Success means the child builds these skills step by step through repeated, motivating practice.

## Positioning

Kazakh-first (with Russian) listening and articulation training built for children with hearing and speech impairments, not adapted from a general early-learning app. It pairs a structured curriculum (preparatory group to grade 4) with on-device phoneme recognition for microphone exercises, and runs offline on school and home devices.

## Operating Context

- Devices: classroom PCs (Electron or browser), tablets and phones (Capacitor apps), often offline or on weak connections.
- Sessions alternate between listening (play a recording, then answer) and production (speak into the microphone; a local phoneme model evaluates it).
- The curriculum runs from the preparatory group to grade 4, plus standalone exercise areas: listening, articulation map and lessons, reading, vowel chains, rhythm, breath, voice modes, cards, verbs and others.
- Teachers and parents use the same platform alongside the child; there is no separate landing site.

## Capabilities and Constraints

- Locales: Kazakh (`kk`, primary) and Russian (`ru`). Every user-facing text must work in both. Long Kazakh words must fit on phone screens.
- Pedagogical invariants (covered by tests): answers open as soon as the recording starts (an answer stops it) and stay locked before it, after an error or after an interruption; a wrong answer allows a retry without punishment; a correct answer gives exactly one reward.
- Cleanup invariant: on exit, every exercise releases timers, playback, microphone streams and blob URLs. A late async result never affects the next screen.
- The platform opens at `/` (`index.html`); the old `/original/index2.html` only redirects there. Existing element IDs and CSS classes are test contracts.
- Fonts and assets must be bundled for offline use (no external font CDNs).
- No backend. Speech evaluation runs locally (ONNX/WASM phoneme model in a worker). Speech plays only bundled kk/ru recordings. No accounts: every learner is a guest and progress stays on the device.

## Brand Commitments

- Names: **Edu CoreX** and **Сиқырлы Дыбыстар Әлемі** («Волшебный мир звуков») are both correct product names. «Видимый звук» / «Көзге көрінетін дыбыс» is the name of the design system, not the product.
- Voice: warm, simple, encouraging. A mistake is "try again", never a punishment.
- Pedagogical colour coding is fixed: vowels red, consonants blue.

## Evidence on Hand

- Real content: the curriculum (`src/features/practice/data/`), learning audio and images (`public/original/`).
- Absent: no pilot schools, partner organisations, endorsements, testimonials or measured outcomes yet. Future work must not claim or imply any of these. Describe the program and its expected skills only.

## Product Principles

1. **Sound must be visible.** The children may not hear a cue, so every audio event needs a clear visual counterpart.
2. **One clear next action.** A child, possibly without an adult nearby, must always know what to press now.
3. **Patience over speed.** Listen first, answer after. Retries are free and calm. Rewards are earned exactly once.
4. **Kazakh first, Russian equal.** Neither locale is an afterthought, in text length, fonts or audio.
5. **Works anywhere, offline.** School PCs, cheap tablets and home phones are all first-class devices.

## Accessibility & Inclusion

- Users have hearing impairments: never rely on sound alone. Audio state (playing, done, recording) must show visually.
- Young, pre-reading users: large targets, short labels, legible letterforms (Andika is the chosen reading face).
- Respect `prefers-reduced-motion`. Motion only where it carries meaning.
- Readable contrast in both light and dark themes.
