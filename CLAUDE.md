# Kindergarten Arcade

React + TypeScript (Vite) SPA of learning games for a kindergartner, with an 8-bit arcade look. No backend: all state lives in the browser (`localStorage`). Deployed to GitHub Pages at `/kindergarten-arcade/` (the Vite `base`). See README.md for what each game does.

## Commands

```bash
npm ci               # Node version is in .nvmrc (24)
npm run dev          # dev server on :5173
npm test             # unit tests (Vitest + Testing Library, jsdom)
npm run lint         # oxlint
npx tsc -b           # typecheck app (+ e2e: npx tsc -p tsconfig.e2e.json --noEmit)
npm run build        # runs unit tests first, then tsc + vite build
npm run test:e2e     # Playwright (desktop + mobile Chrome) against a local production build
```

Before committing: `npm run lint && npm run build`, and `npm run test:e2e` if gameplay or UI changed. CI (`.github/workflows/deploy.yml`) runs lint + build on push to `main`, deploys, then runs the Playwright suite against the live site.

In a Claude Code cloud container, Playwright's bundled browser may not match; point it at the preinstalled one with a throwaway config that sets `use.launchOptions.executablePath: '/opt/pw-browsers/chromium'` (don't commit it).

## Layout

- `src/games/index.ts` — the game registry (`GAMES`). The home screen and App routing come from it.
- `src/games/<game>/` — one folder per game:
  - `<Name>Game.tsx` — wraps `GameShell` + `VoicePicker` and a `mode-toggle` between a scored mode and a no-pressure learn/explore mode.
  - `rounds.ts` — pure logic: `GAME_ID`, session picking, distractor building. Unit-tested in `rounds.test.ts`.
  - The scored mode component (e.g. `InvadersMode.tsx`, `BlastMode.tsx`) takes `{ speech }` so tests can pass `fakeSpeech()`.
- `src/data/` — content plus guardrail tests. `curriculum.ts` holds each game's levels (see "Curriculum" below); `letters.ts` (letters + digraphs), `decodableWords.ts` (Blend Blaster words and their sound spellings), `trickyWords.ts`, `mathFacts.ts`.
- `src/lib/` — shared logic: `scoring` (points + speed bonus), `practice` (adaptive weighting from history), `levels` (cumulative level pools, new-item boost, remembered level per game), `history` (localStorage), `itemDisplay` (how items show in reports/parent dashboard), `sound` (Web Audio blaster/buzzer), `random.shuffle`.
- `src/components/` — shared UI: `GameShell`, `SessionReport`, `ParentsView`, `SpeechBubble`, `BlastBurst`, `LaserShot`, `VoicePicker`, `LevelPicker`, `LevelIntro`.
- `src/hooks/useSpeech.ts` — Web Speech API wrapper; `speak()` returns a promise that resolves when done.
- `src/index.css` — all styles in one file, one commented section per feature; colors are CSS variables on `:root`.
- `e2e/arcade.spec.ts` — Playwright functional tests.

## Curriculum

Reading content follows Metro Nashville Public Schools' kindergarten sequence: the TN Foundational Skills Curriculum Supplement (TDOE's adaptation of CKLA Skills; unit Teacher Guides on bestforall.tnedu.gov). `src/data/curriculum.ts` maps each game's levels to the school units. Principles from the guides that the games keep:

- **Sounds first.** Prompts say the sound ("mmm"), not the letter name; names are taught in Unit 6.
- **Only taught sounds.** A level's words and distractors use only sounds taught by that unit (`decodableWords.test.ts` checks Levels 1–4).
- **Tricky Words aren't whole-word memorization.** The child sounds out the regular part and remembers the tricky part; `trickyWords.ts` marks it, and what it says, as the guides do (`w[a=uh]s`). Call them "Tricky Words" (the school's term), not heart or sight words.
- **The child blends.** Reading games never say the target word before it's answered; help says the separate sounds only.
- **Every level has an intro** (`LevelIntro` + a per-game `*Intro.tsx`). Intros teach with pictures and speak only when the child taps something (no auto-played narration). Each is shown on the level's first visit (`introSeen`/`markIntroSeen` in `lib/levels`) and replayable from the level picker. Blend Blaster's intro examples (`examples` on its levels) must stay out of the quiz. Gameplay tests that aren't about the intro call `markIntroSeen` first; e2e's `openGame` skips it.

## Adding a game

1. Create `src/games/<game>/` following the pattern above, and register it in `src/games/index.ts` (`id`, `title`, `tagline`, `emoji`, `color`).
2. Scored modes should: pick a short session (~10 items) via `practiceWeights` (or `levelWeights` for a leveled game) + `pickPracticeItems` with the game's `GAME_ID`; score with `pointsFor`; show `SessionReport` at the end; and save one `saveSessionEntry` per session (with `items` set).
3. Add the game to `PRACTICE_KINDS` in `src/lib/itemDisplay.ts` so the parent dashboard can show its trouble items.
4. Tests: `rounds.test.ts` for the logic, a gameplay test for the scored mode, and an e2e test. `src/App.test.tsx` already covers opening/exiting every registered game.
5. Update README.md (Games section).

## Gotchas

- `SessionEntry.missedLetters` / `slowLetters` hold practice items for **every** game (words, math facts like `"7-2"`). The names are kept so already-saved history still loads. Don't rename them or change the storage key `phonics.history.v1`.
- Item ids stored in history must stay stable: changing a word, letter, or fact key format orphans past data.
- Keep wrong answers pedagogically meaningful: no distractor that is also correct by ear (cat/kite), and use likely mistakes (look-alike words, one-sound-apart words, off-by-one numbers).
- Word Invaders keeps the game id `sight-words` (it's in saved history) even though it now teaches Tricky Words.
- Moving targets (invader fleets) never settle; Playwright clicks on them need `{ force: true }`.
- `prefers-reduced-motion` shrinks every animation to ~0ms, so an `animationend` handler fires instantly. The invader fleets are exempted (`animation: none`) because their landing handler would otherwise loop; do the same for any new animation that drives game logic.
- Pictures must name one word only: no emoji a child could call something else (lizard/iguana, jacket/coat, yarn/string, a koala/otter read as "bear"). Where no emoji works, draw an SVG in `src/components/Picture.tsx` (`'svg:<name>'`, e.g. the igloo for i) and render items via `<Picture>`.
- Letters and words kids read use `--read-font` (Andika), where capital I, lowercase l and the digit 1 look different; Baloo 2 stays for UI text.
- Kid-facing text is short, encouraging, and spoken aloud; math says "subtract" (not "take away" or "minus"). When a game helps with counting, the child does the counting; never count or reveal the answer for them.
