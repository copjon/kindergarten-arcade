import { describe, expect, it } from 'vitest';
import { BLEND_LEVELS } from '../../data/curriculum';
import { OPTION_COUNT, WORDS_PER_SESSION, blendPool, buildOptions, pickSessionWords, similarity } from './rounds';

describe('Blend Blaster rounds', () => {
  it('picks a short session of distinct words from the level', () => {
    const words = pickSessionWords([], 2);
    expect(words).toHaveLength(WORDS_PER_SESSION);
    expect(new Set(words).size).toBe(WORDS_PER_SESSION);
    for (const w of words) expect(blendPool(2)).toContain(w);
  });

  it('plays every Level 1 word when the level has fewer words than a session', () => {
    expect(pickSessionWords([], 0).sort()).toEqual([...BLEND_LEVELS[0].items].sort());
  });

  it('brings back recently missed words', () => {
    const history = [{ gameId: 'blend-words', missedLetters: ['cat'], slowLetters: [], items: ['cat'] }] as never;
    let withMiss = 0;
    let without = 0;
    for (let run = 0; run < 300; run++) {
      if (pickSessionWords(history, 2).includes('cat')) withMiss++;
      if (pickSessionWords([], 2).includes('cat')) without++;
    }
    expect(withMiss).toBeGreaterThan(without * 1.5);
  });

  it('rates one-sound-apart words as most alike', () => {
    expect(similarity('cat', 'hat')).toBeGreaterThan(similarity('cat', 'dog'));
    expect(similarity('cat', 'cap')).toBeGreaterThan(similarity('cat', 'pig'));
  });

  it('offers look-alike words so the first letter alone does not give it away', () => {
    for (let run = 0; run < 25; run++) {
      const options = buildOptions('hat', blendPool(1)).filter((w) => w !== 'hat');
      // One sound away, like cat and hot: two of the three letters in the same spot.
      const oneSoundAway = options.filter((w) => [...w].filter((c, i) => c === 'hat'[i]).length === 2);
      expect(oneSoundAway.length, options.join()).toBeGreaterThanOrEqual(2);
    }
  });

  it('always offers the target once among distinct options from the pool', () => {
    for (let level = 0; level < BLEND_LEVELS.length; level++) {
      const pool = blendPool(level);
      for (const target of pool) {
        const options = buildOptions(target, pool);
        expect(options).toHaveLength(OPTION_COUNT);
        expect(new Set(options).size).toBe(OPTION_COUNT);
        expect(options.filter((w) => w === target)).toHaveLength(1);
        for (const w of options) expect(pool).toContain(w);
      }
    }
  });
});
