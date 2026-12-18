# Kindergarten Arcade

A little React SPA of learning games for kindergartners, with an 8-bit arcade look. Phonics and early reading follow the Metro Nashville (TN) kindergarten curriculum, plus early math. Built entirely with [Claude Code](https://claude.com/claude-code).

🔗 **Play it here:** https://copjon.github.io/kindergarten-arcade/

## Games

The reading games follow the kindergarten sequence used by Metro Nashville Public Schools: the free [TN Foundational Skills Curriculum Supplement](https://bestforall.tnedu.gov/lessons-and-learning/ela) (built on CKLA Skills). Each game has **levels that line up with the school's units**, shown under the level picker ("school Unit 4"). A level draws from its own items plus every earlier level's, leaning on the new ones. The level picked is remembered per game.

**Every level opens with an intro** the first time it's picked: a short, spoken walk-through of what's new, then "Let's play!". It can be skipped, and the "📘 Intro" button next to the level picker replays it.

- **Alpha Blast:** meets each new sound, sound first ("mmm, mouse!"), with its picture. Ending sounds are heard at the end of a word ("ks, at the end of fox").
- **Blend Blaster:** the level's reading lesson (blending, then two consonants side by side, two letters for one sound, silent e), then blending modeled on two example words: each sound tile lights up as it's said, then the word. The example words never appear in the game, so the intro never reads an answer for the child.
- **Word Invaders:** each new Tricky Word with its tricky part underlined and what that part says, the way the Teacher Guides introduce them ("In was, the A says uh"), plus a sentence.

| School unit | What's taught | Where it's practiced |
| --- | --- | --- |
| 3 | m a t d o c g i | Alpha Blast Level 1, Blend Blaster Level 1 |
| 4 | n h s f v z p e | Alpha Blast Level 2, Blend Blaster Level 2 |
| 5 | b l r u w j y x, k | Alpha Blast Level 3, Blend Blaster Level 3 |
| 6 | consonant clusters (frog, tent) | Blend Blaster Level 4 |
| 7 | ch sh th qu ng | Alpha Blast Level 4, Blend Blaster Level 5 |
| 8 | double letters (ll, ck), first Tricky Words | Blend Blaster Level 5, Word Invaders Level 1 |
| 9 | more Tricky Words | Word Invaders Levels 2–3 |
| 10 | ee, a_e, i_e, o_e, Tricky Words | Blend Blaster Level 6, Word Invaders Level 4 |

### Alpha Blast

*(letter sounds, in the order the school teaches them)*

- **Picture Match** — hear a sound and tap the picture whose word starts with it, or hear a picture's word and tap its letter (prompts are spoken automatically). Sounds come first, as in school: the prompt says "Which picture starts with mmm?", not the letter name (the school teaches names later, in Unit 6). Distractors only use sounds from the level being played, and never two that start with the same sound (e.g. cat and kite). Each session is up to 10 sounds, favoring the level's new ones and ones recently missed or answered slowly. X and ng sit out, since they're taught by their ending sound. Scores points (with a speed bonus for quick, correct first tries only), and ends with a report of which sounds need more practice.
- **Explore Letters** — browse the alphabet and the digraphs (ch, sh, th, ng), hear each one's sound (and a letter's name), and see a picture for a word that starts with it (for x and ng, a word that ends with it: fox, ring). Tap the picture for another example.

### Blend Blaster

*(reading decodable words: the core of the school's Units 3–10)*

- **Read It** — a word appears (never spoken), the child sounds it out and blasts its picture. The wrong pictures are words a sound or two away (cat, hat, cot), like the school's chaining drills, so guessing from the first letter doesn't work. "🐢 Sound it out" says each sound on its own and leaves the blending to the child; using it counts as help, so the word comes back for more practice. After two misses the right picture glows. Every word only uses sounds taught by its level's unit (checked by a unit test).
- **Sound It Out** — tap each sound tile to hear it (letter teams like "sh" and "ck" share a tile; a silent e gets its own tile tied to its vowel), then "Blend it". The picture stays hidden until the word has been blended.

### Word Invaders

*(Tricky Words from school Units 8–10: the, of, was, said, they, ...)*

- **Invaders** — hear a word, then blast the alien ship carrying it before the fleet lands. A miss tells you what the word you hit actually says; after two misses the right ship glows as a hint. Each session picks 6 of the level's words (twice each, 12 waves), favoring new ones and ones recently missed or answered slowly.
- **Learn Words** — see each Tricky Word with its **tricky part underlined**, the way the school's readers mark it ("w<u>a</u>s": sound out the w and s, remember the a says /u/), plus a picture and a sentence. Tap to hear it said, spelled out, or used in context.

### Math Blasters

*(addition and subtraction facts with numbers up to 10, per the Tennessee kindergarten math standards)*

- **Blast** — see and hear a problem ("What is 7 subtract 2?") and blast the UFO carrying the answer. Pick ➕ Add, ➖ Subtract, or 🔀 Mix (an even split), and **Up to 5** (the standards' fluency goal, K.OA.A.5) or **Up to 10** (K.OA.A.2). Both choices are remembered. A "Build it" button, or any miss, brings up the picture builder (see below); while he builds, the UFOs step aside and the same four answers sit as big buttons right under his pictures, so nothing is falling or off-screen. Wrong answers are the likely mistakes (off by one, or adding instead of subtracting), and after two misses the right UFO glows. Each session is 10 facts, favoring ones recently missed or answered slowly; facts with a zero (3 + 0, 5 − 5) come up less since they teach little. The fleet descends slower than in Word Invaders to leave time for counting.
- **Count It** — build any fact up to 10 with the arrows (or roll a 🎲 new one), build it with pictures, and answer on a 0–10 number pad. The answer is never shown or said until he picks it.

**He builds the problem himself; the game never counts for him.** The builder starts empty. For adding, there's a box per number ("Make 3", "Make 4"), and each press of its ＋ button makes one picture pop in. For subtracting, he makes the first number the same way, then each press of ✖ Subtract crosses one out. Nothing shows a running count, so he has to count as he builds and again to find the answer. Tapping a picture undoes it (removes it, or brings back a crossed-out one), and "Start over" clears everything. Pictures sit in rows of five, like a ten-frame.

### For Parents

A dashboard (linked from the home screen) that stores every finished round in the browser's `localStorage` — no account or server needed. It shows:

- "Letter sounds to work on", "Words to sound out", "Tricky Words to work on", and "Math facts to work on" lists, weighted by how often each was missed or answered slowly across all past sessions.
- Full game history with score, first-try accuracy, and average response time per session.

## Tech

- React + TypeScript, scaffolded with Vite
- No backend — all state (including history) lives in the browser
- Speech via the Web Speech API (`speechSynthesis`)

## Running locally

```bash
npm install
npm run dev
```

## Testing

```bash
npm test            # unit tests (Vitest + Testing Library)
npm run test:e2e    # functional tests (Playwright) against a local production build
```

- **Unit tests** live next to the code (`src/**/*.test.ts(x)`) and cover scoring, round building, history storage, the report and parent dashboard, gameplay, and data guardrails (e.g. every picture word starts with its letter, and no emoji is reused across letters). They run as part of `npm run build`, so a failing test stops the build.
- **Functional tests** live in `e2e/` and play the games in real desktop and mobile Chrome. Set `BASE_URL` to run them against a deployed site instead of a local build.

## Deployment

Pushing to `main` runs the workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. **Build + unit tests:** lint, unit tests, then the production build. Any failure stops here and nothing is deployed.
2. **Deploy** to GitHub Pages.
3. **Functional tests:** waits until the live site serves the new commit (each build is stamped with its commit SHA), then runs the Playwright suite against it. On failure, the Playwright report is attached to the run.

## License

[MIT](LICENSE)
