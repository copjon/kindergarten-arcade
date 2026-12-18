import { describe, expect, it } from 'vitest';
import { SOUND_CARDS, soundsAlike } from '../../data/letters';
import { SOUND_LEVELS } from '../../data/curriculum';
import type { SessionEntry } from '../../lib/history';
import { OPTION_COUNT, QUIZ_LETTERS, SESSION_LETTERS, buildRound, newSessionOrder, quizPool } from './rounds';

describe('Alpha Blast rounds', () => {
  it('asks a short session of distinct quizzable letters', () => {
    const order = newSessionOrder();
    expect(order).toHaveLength(SESSION_LETTERS);
    expect(new Set(order).size).toBe(SESSION_LETTERS);
    for (const letter of order) expect(QUIZ_LETTERS.map((l) => l.letter)).toContain(letter);
  });

  it('leaves out x and ng, which are taught by their ending sound', () => {
    expect(QUIZ_LETTERS.map((l) => l.letter)).not.toContain('x');
    expect(QUIZ_LETTERS.map((l) => l.letter)).not.toContain('ng');
    expect(QUIZ_LETTERS).toHaveLength(SOUND_CARDS.length - 2);
  });

  it('starts with the first eight sounds the school teaches (Unit 3)', () => {
    expect(quizPool(0)).toEqual(['m', 'a', 't', 'd', 'o', 'c', 'g', 'i']);
    for (let run = 0; run < 20; run++) {
      const order = newSessionOrder([], 0);
      expect(order).toHaveLength(8);
      for (const letter of order) expect(quizPool(0)).toContain(letter);
    }
  });

  it('keeps every distractor inside the level being played', () => {
    const pool = quizPool(1);
    for (const letter of pool) {
      for (let run = 0; run < 10; run++) {
        for (const o of buildRound(letter, 'pickLetter', pool).options) expect(pool).toContain(o.letter);
      }
    }
  });

  it('leans each session toward the sounds its level adds', () => {
    const fresh = new Set(SOUND_LEVELS[1].items);
    let freshCount = 0;
    for (let run = 0; run < 200; run++) freshCount += newSessionOrder([], 1).filter((l) => fresh.has(l)).length;
    // 8 new + 8 review letters, new ones weighted double: well over half of each session.
    expect(freshCount / 200).toBeGreaterThan(5.5);
  });

  it('covers every sound card in some level', () => {
    const covered = SOUND_LEVELS.flatMap((l) => l.items).sort();
    expect(covered).toEqual(SOUND_CARDS.map((l) => l.letter).sort());
  });

  it('brings back recently missed letters', () => {
    const history = [{ gameId: 'letter-sounds', missedLetters: ['q'], slowLetters: [], items: ['q'] } as unknown as SessionEntry];
    let included = 0;
    for (let run = 0; run < 100; run++) if (newSessionOrder(history).includes('q')) included++;
    expect(included).toBeGreaterThan(70);
  });

  it('never offers a distractor that starts with the same sound as the target', () => {
    for (const target of QUIZ_LETTERS) {
      for (let run = 0; run < 20; run++) {
        for (const o of buildRound(target.letter).options) {
          if (o.letter === target.letter) continue;
          const other = SOUND_CARDS.find((l) => l.letter === o.letter)!;
          expect(soundsAlike(other, target), `${o.letter} offered for ${target.letter}`).toBe(false);
          expect(other.soundAt, o.letter).not.toBe('end');
        }
      }
    }
  });

  it.each(['pickPicture', 'pickLetter'] as const)('%s rounds have one correct answer among distinct options', (mode) => {
    for (const { letter } of QUIZ_LETTERS) {
      const round = buildRound(letter, mode);
      expect(round.mode).toBe(mode);
      expect(round.options).toHaveLength(OPTION_COUNT);
      expect(new Set(round.options.map((o) => o.letter)).size).toBe(OPTION_COUNT);
      expect(round.options.filter((o) => o.letter === letter)).toHaveLength(1);
    }
  });

  it('pickPicture options carry pictures and the target shows its own picture', () => {
    const round = buildRound('m', 'pickPicture');
    for (const o of round.options) {
      expect(o.emoji).toBeTruthy();
      expect(o.word?.startsWith(o.letter)).toBe(true);
    }
    const correct = round.options.find((o) => o.letter === 'm')!;
    expect(correct.word).toBe(round.picture.word);
  });

  it('pickLetter options are letters only, and the prompt picture matches the target', () => {
    const round = buildRound('t', 'pickLetter');
    for (const o of round.options) expect(o.emoji).toBeUndefined();
    expect(round.picture.word[0]).toBe('t');
  });

  it('rejects unknown letters', () => {
    expect(() => buildRound('?')).toThrow();
  });
});
