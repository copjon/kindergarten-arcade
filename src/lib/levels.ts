import type { Level } from '../data/curriculum';
import type { SessionEntry } from './history';
import { practiceWeights } from './practice';

/** A level's own (new) items count this much more than review items from earlier levels. */
export const NEW_ITEM_BOOST = 2;

const storageKey = (gameId: string) => `arcade.level.${gameId}`;

/** The level last picked for this game (an index into its levels), or the first. */
export function loadLevel(gameId: string, levels: Level[]): number {
  try {
    const n = Number(localStorage.getItem(storageKey(gameId)));
    if (Number.isInteger(n) && n >= 0 && n < levels.length) return n;
  } catch {
    /* ignore */
  }
  return 0;
}

export function saveLevel(gameId: string, index: number): void {
  try {
    localStorage.setItem(storageKey(gameId), String(index));
  } catch {
    /* ignore */
  }
}

/** Everything a level covers: its own items plus every earlier level's. */
export function levelPool(levels: Level[], index: number): string[] {
  return levels.slice(0, index + 1).flatMap((l) => l.items);
}

/** Practice weights over a level's pool, leaning toward the items this level adds. */
export function levelWeights(
  levels: Level[],
  index: number,
  history: SessionEntry[],
  gameId: string,
  pool: string[] = levelPool(levels, index),
): Map<string, number> {
  const weights = practiceWeights(pool, history, gameId);
  const fresh = new Set(levels[index].items);
  for (const [item, w] of weights) if (fresh.has(item)) weights.set(item, w * NEW_ITEM_BOOST);
  return weights;
}

const introKey = (gameId: string, index: number) => `arcade.intro.${gameId}.${index}`;

/** Whether this level's intro has been played (or skipped) before. */
export function introSeen(gameId: string, index: number): boolean {
  try {
    return localStorage.getItem(introKey(gameId, index)) === '1';
  } catch {
    return true; // no storage: don't replay the intro every visit
  }
}

export function markIntroSeen(gameId: string, index: number): void {
  try {
    localStorage.setItem(introKey(gameId, index), '1');
  } catch {
    /* ignore */
  }
}
