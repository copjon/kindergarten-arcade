import { describe, expect, it } from 'vitest';
import { TRICKY_WORDS, findTrickyWord, trickyExplanation, wordParts } from './trickyWords';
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
    expect(wordParts('w[a=uh]s')).toEqual([
      { text: 'w', tricky: false },
      { text: 'a', tricky: true, says: 'uh' },
      { text: 's', tricky: false },
    ]);
    expect(wordParts('[wh=wuh][y=eye]')).toEqual([
      { text: 'wh', tricky: true, says: 'wuh' },
      { text: 'y', tricky: true, says: 'eye' },
    ]);
    expect(wordParts('[one]')).toEqual([{ text: 'one', tricky: true }]);
  });

  it('says what each tricky part says, unless the whole word is tricky', () => {
    for (const w of TRICKY_WORDS) {
      const parts = wordParts(w.parts).filter((p) => p.tricky);
      if (parts.length === 1 && parts[0].text === w.word) continue;
      for (const p of parts) expect(p.says, `${w.word}: ${p.text}`).toBeTruthy();
    }
  });

  it('explains a Tricky Word the way the Teacher Guides do', () => {
    expect(trickyExplanation(findTrickyWord('was')!)).toBe('In was, the A says uh.');
    expect(trickyExplanation(findTrickyWord('where')!)).toBe('In where, the letters W, H say wuh, and the letters E, R, E say air.');
    expect(trickyExplanation(findTrickyWord('one')!)).toBe('The whole word one is tricky!');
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
