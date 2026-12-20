import { describe, expect, it } from 'vitest';
import { TRICKY_WORD_LEVELS } from '../../data/curriculum';
import { ALL_WORDS, APPEARANCES_PER_WORD, OPTION_COUNT, WORDS_PER_SESSION, buildOptions, buildOrder, pickSessionWords, wordPool } from './rounds';

describe('Word Invaders rounds', () => {
  it('picks a short set of distinct words for each session', () => {
    const words = pickSessionWords();
    expect(words).toHaveLength(WORDS_PER_SESSION);
    expect(new Set(words).size).toBe(WORDS_PER_SESSION);
  });

  it('repeats every word the same number of times per session', () => {
    for (let run = 0; run < 25; run++) {
      const words = ['the', 'a', 'of', 'was'];
      const order = buildOrder(words);
      expect(order).toHaveLength(words.length * APPEARANCES_PER_WORD);
      for (const word of words) {
        expect(order.filter((w) => w === word)).toHaveLength(APPEARANCES_PER_WORD);
      }
    }
  });

  it('never asks for the same word twice in a row', () => {
    for (let run = 0; run < 25; run++) {
      const order = buildOrder();
      order.forEach((w, i) => {
        if (i > 0) expect(w).not.toBe(order[i - 1]);
      });
    }
  });

  it('picks look-alike distractors so length alone does not give the answer away', () => {
    for (let run = 0; run < 25; run++) {
      const forWhen = buildOptions('when');
      for (const w of forWhen) expect(w.length, w).toBeGreaterThanOrEqual(3);
      expect(forWhen.filter((w) => w.startsWith('w')).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('starts with the Unit 8 Tricky Words', () => {
    expect(wordPool(0)).toEqual(['the', 'a', 'of', 'all', 'from', 'one', 'was']);
    for (let run = 0; run < 20; run++) {
      for (const w of pickSessionWords([], 0)) expect(wordPool(0)).toContain(w);
    }
  });

  it('keeps distractors inside the level being played', () => {
    const pool = wordPool(0);
    for (const target of pool) for (const w of buildOptions(target, pool)) expect(pool).toContain(w);
  });

  it('leans each session toward the words its level adds', () => {
    const fresh = new Set(TRICKY_WORD_LEVELS[1].items);
    let freshCount = 0;
    for (let run = 0; run < 200; run++) freshCount += pickSessionWords([], 1).filter((w) => fresh.has(w)).length;
    expect(freshCount / 200).toBeGreaterThan(3.5);
  });

  it('always offers the target once among distinct options', () => {
    for (const target of ALL_WORDS) {
      const options = buildOptions(target);
      expect(options).toHaveLength(OPTION_COUNT);
      expect(new Set(options).size).toBe(OPTION_COUNT);
      expect(options.filter((w) => w === target)).toHaveLength(1);
    }
  });
});
