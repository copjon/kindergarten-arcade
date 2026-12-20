import { SOUND_CARDS, cardLabel } from '../data/letters';
import { findTrickyWord } from '../data/trickyWords';
import { findDecodableWord } from '../data/decodableWords';
import { parseFact, writtenFact } from '../data/mathFacts';

export interface ItemDisplay {
  icon: string;
  label: string;
  tag: string;
}

export function describeLetter(letter: string): ItemDisplay {
  const info = SOUND_CARDS.find((l) => l.letter === letter);
  return { icon: info?.pictures[0].emoji ?? '', label: cardLabel(letter), tag: letter.length > 1 ? letter : letter.toUpperCase() };
}

export function describeWord(word: string): ItemDisplay {
  const info = findTrickyWord(word);
  return { icon: info?.emoji ?? '🧐', label: word, tag: word };
}

export function describeDecodable(word: string): ItemDisplay {
  return { icon: findDecodableWord(word)?.emoji ?? '📖', label: word, tag: word };
}

export function describeFact(key: string): ItemDisplay {
  const fact = parseFact(key);
  if (!fact) return { icon: '🔢', label: key, tag: key };
  return { icon: fact.op === '+' ? '➕' : '➖', label: `${writtenFact(fact)} = ${fact.answer}`, tag: writtenFact(fact) };
}

/** How each game's practice items (stored in history) are shown to parents. */
export const PRACTICE_KINDS: Record<string, { heading: string; describe: (item: string) => ItemDisplay }> = {
  'sight-words': { heading: 'Tricky Words to work on', describe: describeWord },
  'blend-words': { heading: 'Words to sound out', describe: describeDecodable },
  'letter-sounds': { heading: 'Letter sounds to work on', describe: describeLetter },
  'math-blasters': { heading: 'Math facts to work on', describe: describeFact },
};

export function describeItem(gameId: string, item: string): ItemDisplay {
  return (PRACTICE_KINDS[gameId]?.describe ?? describeLetter)(item);
}
