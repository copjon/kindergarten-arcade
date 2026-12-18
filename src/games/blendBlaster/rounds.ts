import { BLEND_LEVELS } from '../../data/curriculum';
import { soundSpellings } from '../../data/decodableWords';
import type { SessionEntry } from '../../lib/history';
import { levelPool, levelWeights } from '../../lib/levels';
import { pickPracticeItems } from '../../lib/practice';
import { shuffle } from '../../lib/random';

export const GAME_ID = 'blend-words';
export const WORDS_PER_SESSION = 10;
export const OPTION_COUNT = 4;

/** The words a level covers: its own and every earlier level's. */
export function blendPool(level = BLEND_LEVELS.length - 1): string[] {
  return levelPool(BLEND_LEVELS, level);
}

/** The session's words, leaning toward the level's new words and ones recently missed or answered slowly. */
export function pickSessionWords(history: SessionEntry[] = [], level = BLEND_LEVELS.length - 1): string[] {
  return pickPracticeItems(levelWeights(BLEND_LEVELS, level, history, GAME_ID), WORDS_PER_SESSION);
}

/** Higher is more alike: letters in the same spot count most (cat / hat / cap), then same length. */
export function similarity(a: string, b: string): number {
  let same = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) same++;
  // Letters lined up from the end too, so "frog" and "dog" still share "og".
  for (let i = 1; i <= Math.min(a.length, b.length); i++) if (a.at(-i) === b.at(-i)) same++;
  return same + (a.length === b.length ? 1 : 0);
}

/**
 * Wrong pictures are words that differ by a sound or two (cat → hat, cap,
 * cot), like the school's chaining drills, so guessing from the first letter
 * doesn't work: the child has to read through the whole word.
 */
export function buildOptions(target: string, pool: string[] = blendPool()): string[] {
  const others = shuffle(pool.filter((w) => w !== target))
    .sort((a, b) => similarity(target, b) - similarity(target, a))
    .slice(0, OPTION_COUNT - 1);
  return shuffle([target, ...others]);
}

export interface Tile {
  text: string;
  /** Which sound of the word this tile belongs to (a silent e shares its vowel's). */
  sound: number;
}

/** One tile per sound; a silent e gets its own tile at the end, tied to its vowel. */
export function tilesFor(word: string): Tile[] {
  const tiles: Tile[] = [];
  let silentE: Tile | null = null;
  soundSpellings(word).forEach((spelling, sound) => {
    if (spelling.endsWith('_e')) {
      tiles.push({ text: spelling[0], sound });
      silentE = { text: 'e', sound };
    } else {
      tiles.push({ text: spelling, sound });
    }
  });
  return silentE ? [...tiles, silentE] : tiles;
}
