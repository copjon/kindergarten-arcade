import { SOUND_CARDS, randomPicture, soundsAlike, type LetterInfo, type LetterPicture } from '../../data/letters';
import { SOUND_LEVELS } from '../../data/curriculum';
import type { SessionEntry } from '../../lib/history';
import { levelPool, levelWeights } from '../../lib/levels';
import { pickPracticeItems } from '../../lib/practice';
import { shuffle } from '../../lib/random';

export type RoundMode = 'pickPicture' | 'pickLetter';

export interface RoundOption {
  letter: string;
  word?: string;
  emoji?: string;
}

export interface Round {
  mode: RoundMode;
  target: LetterInfo;
  picture: LetterPicture;
  options: RoundOption[];
}

export const GAME_ID = 'letter-sounds';
export const OPTION_COUNT = 4;
export const SESSION_LETTERS = 10;

// Sounds taught at the end of a word (x in box, ng in ring) can't be asked as "starts with".
export const QUIZ_LETTERS = SOUND_CARDS.filter((l) => l.soundAt !== 'end');
const isQuizLetter = (letter: string) => QUIZ_LETTERS.some((l) => l.letter === letter);

/** The letters a level quizzes: its own and every earlier level's, minus end-sound ones. */
export function quizPool(level = SOUND_LEVELS.length - 1): string[] {
  return levelPool(SOUND_LEVELS, level).filter(isQuizLetter);
}

/** A short session from the level's letters, weighted toward new ones and ones recently missed or slow. */
export function newSessionOrder(history: SessionEntry[] = [], level = SOUND_LEVELS.length - 1): string[] {
  const weights = levelWeights(SOUND_LEVELS, level, history, GAME_ID, quizPool(level));
  return pickPracticeItems(weights, SESSION_LETTERS);
}

/** Distractors come from the same level, so a child is never asked about a sound they haven't been taught. */
export function buildRound(
  letter: string,
  mode: RoundMode = Math.random() < 0.5 ? 'pickPicture' : 'pickLetter',
  pool: string[] = quizPool(),
): Round {
  const target = QUIZ_LETTERS.find((l) => l.letter === letter);
  if (!target) throw new Error(`Unknown letter: ${letter}`);
  const picture = randomPicture(target);
  const candidates = QUIZ_LETTERS.filter((l) => pool.includes(l.letter));
  // A distractor that starts with the same sound (cat vs. kite) would also be a right answer by ear.
  const distractorLetters = shuffle(candidates.filter((l) => l !== target && !soundsAlike(l, target))).slice(
    0,
    OPTION_COUNT - 1,
  );

  const options: RoundOption[] =
    mode === 'pickPicture'
      ? shuffle([{ letter: target.letter, ...picture }, ...distractorLetters.map((l) => ({ letter: l.letter, ...randomPicture(l) }))])
      : shuffle([{ letter: target.letter }, ...distractorLetters.map((l) => ({ letter: l.letter }))]);

  return { mode, target, picture, options };
}
