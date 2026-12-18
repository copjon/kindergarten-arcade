import { TRICKY_WORD_LEVELS } from '../../data/curriculum';
import type { SessionEntry } from '../../lib/history';
import { levelPool, levelWeights } from '../../lib/levels';
import { pickPracticeItems } from '../../lib/practice';
import { shuffle } from '../../lib/random';

export const GAME_ID = 'sight-words';
export const WORDS_PER_SESSION = 6;
export const APPEARANCES_PER_WORD = 2;
export const OPTION_COUNT = 4;
export const ALL_WORDS = levelPool(TRICKY_WORD_LEVELS, TRICKY_WORD_LEVELS.length - 1);

/** The words a level covers: its own Tricky Words and every earlier level's. */
export function wordPool(level = TRICKY_WORD_LEVELS.length - 1): string[] {
  return levelPool(TRICKY_WORD_LEVELS, level);
}

/** The session's words, leaning toward the level's new words and ones recently missed or answered slowly. */
export function pickSessionWords(history: SessionEntry[] = [], level = TRICKY_WORD_LEVELS.length - 1): string[] {
  return pickPracticeItems(levelWeights(TRICKY_WORD_LEVELS, level, history, GAME_ID), WORDS_PER_SESSION);
}

/** Every word appears APPEARANCES_PER_WORD times, never twice in a row. */
export function buildOrder(words: string[] = ALL_WORDS): string[] {
  const pool = words.flatMap((w) => Array<string>(APPEARANCES_PER_WORD).fill(w));
  for (let attempt = 0; attempt < 100; attempt++) {
    const order = shuffle(pool);
    if (order.every((w, i) => i === 0 || w !== order[i - 1])) return order;
  }
  return shuffle(pool);
}

/** Lower is more confusable: similar length, and a shared first letter (when / what / where / which). */
function confusability(target: string, other: string): number {
  const sameStart = target[0].toLowerCase() === other[0].toLowerCase() ? 1 : 0;
  return Math.abs(target.length - other.length) - sameStart;
}

/** Distractors look like the target, so the right ship can't be spotted by length or first letter alone. */
export function buildOptions(target: string, words: string[] = ALL_WORDS): string[] {
  const others = shuffle(words.filter((w) => w !== target))
    .sort((a, b) => confusability(target, a) - confusability(target, b))
    .slice(0, OPTION_COUNT - 1);
  return shuffle([target, ...others]);
}
