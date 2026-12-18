import { describe, expect, it } from 'vitest';
import { BLEND_LEVELS, SOUND_LEVELS } from './curriculum';
import { levelPool } from '../lib/levels';
import { DECODABLE_WORDS, soundSpellings, spokenSounds } from './decodableWords';

describe('decodable word data', () => {
  it('puts every word in exactly one level, and every level word has a picture', () => {
    const leveled = BLEND_LEVELS.flatMap((l) => l.items);
    expect(new Set(leveled).size).toBe(leveled.length);
    expect([...leveled].sort()).toEqual(DECODABLE_WORDS.map((w) => w.word).sort());
  });

  it('never reuses a picture', () => {
    const emoji = DECODABLE_WORDS.map((w) => w.emoji);
    expect(new Set(emoji).size).toBe(emoji.length);
  });

  // Levels 1–3 match Units 3–5; Level 4 (clusters) uses only sounds from those units too.
  it('only uses letter sounds the child has been taught by that point', () => {
    const unitsBefore = [1, 2, 3, 3];
    unitsBefore.forEach((soundLevels, i) => {
      const taught = new Set(levelPool(SOUND_LEVELS, soundLevels - 1));
      for (const word of BLEND_LEVELS[i].items) {
        for (const s of soundSpellings(word)) expect(taught.has(s), `${word} (${BLEND_LEVELS[i].name}) uses ${s}`).toBe(true);
      }
    });
  });

  it('gives every level an intro lesson with pictured example words that never come up in the quiz', () => {
    const quizWords = new Set(BLEND_LEVELS.flatMap((l) => l.items));
    for (const level of BLEND_LEVELS) {
      expect(level.tip, level.name).toBeTruthy();
      expect(level.examples?.length, level.name).toBeGreaterThan(0);
      for (const { word, emoji } of level.examples!) {
        expect(quizWords.has(word), `${word} (${level.name})`).toBe(false);
        expect(emoji, word).toBeTruthy();
      }
    }
  });

  it('only uses taught sounds in the first levels’ intro examples', () => {
    [1, 2, 3, 3].forEach((soundLevels, i) => {
      const taught = new Set(levelPool(SOUND_LEVELS, soundLevels - 1));
      for (const { word } of BLEND_LEVELS[i].examples!) {
        for (const s of soundSpellings(word)) expect(taught.has(s), `${word} uses ${s}`).toBe(true);
      }
    });
  });

  it('keeps the first levels to three-sound words', () => {
    for (const level of BLEND_LEVELS.slice(0, 3)) {
      for (const word of level.items) expect(soundSpellings(word), word).toHaveLength(3);
    }
  });
});

describe('soundSpellings', () => {
  it('splits a word into the spellings of its sounds', () => {
    expect(soundSpellings('cat')).toEqual(['c', 'a', 't']);
    expect(soundSpellings('frog')).toEqual(['f', 'r', 'o', 'g']);
    expect(soundSpellings('ship')).toEqual(['sh', 'i', 'p']);
    expect(soundSpellings('duck')).toEqual(['d', 'u', 'ck']);
    expect(soundSpellings('shell')).toEqual(['sh', 'e', 'll']);
    expect(soundSpellings('teeth')).toEqual(['t', 'ee', 'th']);
    expect(soundSpellings('queen')).toEqual(['qu', 'ee', 'n']);
  });

  it('keeps a silent-e vowel with its e', () => {
    expect(soundSpellings('cake')).toEqual(['c', 'a_e', 'k']);
    expect(soundSpellings('plane')).toEqual(['p', 'l', 'a_e', 'n']);
    expect(soundSpellings('bee')).toEqual(['b', 'ee']);
  });

  it('has a spoken sound for every spelling in every word', () => {
    for (const { word } of DECODABLE_WORDS) {
      const sounds = spokenSounds(word);
      const spellings = soundSpellings(word);
      // A spelling with no sound of its own would just be read out as letters.
      sounds.forEach((s, i) => expect(s === spellings[i] && s.length > 1, `${word}: ${spellings[i]}`).toBe(false));
    }
    expect(spokenSounds('cat')).toEqual(['kuh', 'ah', 'tuh']);
    expect(spokenSounds('kite')).toEqual(['kuh', 'eye', 'tuh']);
  });
});
