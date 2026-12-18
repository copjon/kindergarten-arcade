import { describe, expect, it } from 'vitest';
import { TRICKY_WORDS, wordParts } from './trickyWords';
import { TRICKY_WORD_LEVELS } from './curriculum';

describe('tricky word data', () => {
  it('has no duplicate words', () => {
    const words = TRICKY_WORDS.map((w) => w.word);
    expect(new Set(words).size).toBe(words.length);
  });

  it('puts every word in exactly one level, and every level word has data', () => {
    const leveled = TRICKY_WORD_LEVELS.flatMap((l) => l.items);
    expect(new Set(leveled).size).toBe(leveled.length);
    expect([...leveled].sort()).toEqual(TRICKY_WORDS.map((w) => w.word).sort());
  });

  it('marks parts that spell out the word, with at least one tricky part', () => {
    for (const w of TRICKY_WORDS) {
      const parts = wordParts(w.parts);
      expect(parts.map((p) => p.text).join(''), w.word).toBe(w.word);
      expect(parts.some((p) => p.tricky), w.word).toBe(true);
    }
  });

  it('splits a marked word into regular and tricky parts', () => {
    expect(wordParts('w[a]s')).toEqual([
      { text: 'w', tricky: false },
      { text: 'a', tricky: true },
      { text: 's', tricky: false },
    ]);
    expect(wordParts('[wh][y]')).toEqual([
      { text: 'wh', tricky: true },
      { text: 'y', tricky: true },
    ]);
  });

  it('uses each word, as a whole word, in its own example sentence', () => {
    for (const { word, sentence } of TRICKY_WORDS) {
      expect(sentence, word).toMatch(new RegExp(`\\b${word}\\b`, 'i'));
    }
  });

  it('gives every word its own emoji', () => {
    const emoji = TRICKY_WORDS.map((w) => w.emoji);
    for (const w of TRICKY_WORDS) expect(w.emoji, w.word).not.toBe('');
    expect(new Set(emoji).size).toBe(emoji.length);
  });
});
