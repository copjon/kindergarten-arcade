import { describe, expect, it } from 'vitest';
import { DIGRAPHS, LETTERS, SOUND_CARDS, cardLabel, randomPicture, soundsAlike } from './letters';

const allPictures = SOUND_CARDS.flatMap((l) => l.pictures.map((p) => ({ ...p, letter: l.letter })));

describe('letter data', () => {
  it('covers the alphabet a–z in order', () => {
    expect(LETTERS.map((l) => l.letter).join('')).toBe('abcdefghijklmnopqrstuvwxyz');
  });

  it('gives every letter a sound and at least one picture', () => {
    for (const l of LETTERS) {
      expect(l.sound, l.letter).not.toBe('');
      expect(l.pictures.length, l.letter).toBeGreaterThan(0);
    }
  });

  it('only uses picture words that start with their letter (or end with it, for end-sound letters)', () => {
    for (const l of LETTERS) {
      for (const p of l.pictures) {
        const edge = l.soundAt === 'end' ? p.word.at(-1) : p.word[0];
        expect(edge, `${p.word} under "${l.letter}"`).toBe(l.letter);
      }
    }
  });

  // A picture shared between letters would make a question ambiguous.
  it('never reuses the same emoji or word for two different pictures', () => {
    const emoji = allPictures.map((p) => p.emoji);
    const words = allPictures.map((p) => p.word);
    expect(new Set(emoji).size).toBe(emoji.length);
    expect(new Set(words).size).toBe(words.length);
  });
});

describe('digraphs', () => {
  it('are the two-letter sounds of school Unit 7', () => {
    expect(DIGRAPHS.map((d) => d.letter)).toEqual(['ch', 'sh', 'th', 'ng']);
  });

  it('only use picture words that start (or, for ng, end) with the digraph', () => {
    for (const d of DIGRAPHS) {
      for (const p of d.pictures) {
        const ok = d.soundAt === 'end' ? p.word.endsWith(d.letter) : p.word.startsWith(d.letter);
        expect(ok, `${p.word} under "${d.letter}"`).toBe(true);
      }
    }
  });

  it('are written lowercase only, while single letters show both cases', () => {
    expect(cardLabel('ch')).toBe('ch');
    expect(cardLabel('m')).toBe('Mm');
  });
});

describe('soundsAlike', () => {
  const byLetter = (c: string) => LETTERS.find((l) => l.letter === c)!;

  it('groups the letters that open with a /k/ sound', () => {
    for (const [a, b] of [['c', 'k'], ['c', 'q'], ['k', 'x']]) expect(soundsAlike(byLetter(a), byLetter(b))).toBe(true);
  });

  it('keeps clearly different sounds apart', () => {
    for (const [a, b] of [['b', 'd'], ['m', 'n'], ['e', 'i']]) expect(soundsAlike(byLetter(a), byLetter(b))).toBe(false);
  });
});

describe('randomPicture', () => {
  it('avoids repeating the current picture when the letter has others', () => {
    const a = LETTERS.find((l) => l.letter === 'a')!;
    for (let i = 0; i < 50; i++) {
      expect(randomPicture(a, a.pictures[0]).word).not.toBe(a.pictures[0].word);
    }
  });

  it('still returns the only picture when there is just one', () => {
    const solo = { letter: 'z', sound: 'zzz', pictures: [{ word: 'zebra', emoji: '🦓' }] };
    expect(randomPicture(solo, solo.pictures[0])).toEqual(solo.pictures[0]);
  });
});
