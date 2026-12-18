export interface TrickyWord {
  word: string;
  /**
   * The word with its tricky part(s) in [brackets], as the TN Foundational
   * Skills Teacher Guides mark them: the rest reads just as it sounds. "w[a]s"
   * is read /w/ /u/ /z/: only the 'a' breaks the rules. A word in brackets
   * whole ("[one]") is tricky all the way through.
   */
  parts: string;
  sentence: string;
  emoji: string;
}

export interface WordPart {
  text: string;
  tricky: boolean;
}

/**
 * Tricky Words (school Units 8–10). The school doesn't teach these as whole
 * shapes to memorize: children sound out the regular part and remember only
 * the tricky part. Level order lives in TRICKY_WORD_LEVELS (curriculum.ts).
 */
export const TRICKY_WORDS: TrickyWord[] = [
  // Unit 8
  { word: 'the', parts: 'th[e]', sentence: 'Pet the dog.', emoji: '🐶' },
  { word: 'a', parts: '[a]', sentence: 'I see a cat.', emoji: '🐱' },
  { word: 'of', parts: '[o][f]', sentence: 'A cup of milk.', emoji: '🥛' },
  { word: 'all', parts: '[a]ll', sentence: 'We all clap.', emoji: '👏' },
  { word: 'from', parts: 'fr[o]m', sentence: 'A gift from Mom.', emoji: '🎁' },
  { word: 'one', parts: '[one]', sentence: 'I have one hat.', emoji: '☝️' },
  { word: 'was', parts: 'w[a]s', sentence: 'The dog was hot.', emoji: '🥵' },
  // Unit 9
  { word: 'when', parts: '[wh]en', sentence: 'When can we go?', emoji: '⏰' },
  { word: 'word', parts: 'w[or]d', sentence: 'Read the word.', emoji: '📖' },
  { word: 'why', parts: '[wh][y]', sentence: 'Why is it wet?', emoji: '🤔' },
  { word: 'to', parts: 't[o]', sentence: 'We go to the park.', emoji: '🌳' },
  { word: 'where', parts: '[wh][ere]', sentence: 'Where is the cat?', emoji: '🔍' },
  { word: 'no', parts: 'n[o]', sentence: 'No, thank you!', emoji: '🙅' },
  { word: 'I', parts: '[I]', sentence: 'I like to play.', emoji: '🙋' },
  { word: 'what', parts: '[wh][a]t', sentence: 'What is that?', emoji: '🧐' },
  { word: 'so', parts: 's[o]', sentence: 'I am so happy!', emoji: '😄' },
  { word: 'which', parts: '[wh]ich', sentence: 'Which one is red?', emoji: '🤷' },
  { word: 'once', parts: '[once]', sentence: 'Once upon a time...', emoji: '🏰' },
  { word: 'said', parts: 's[ai]d', sentence: 'Mom said yes.', emoji: '💬' },
  { word: 'says', parts: 's[ay]s', sentence: 'The cow says moo.', emoji: '🐄' },
  { word: 'are', parts: '[are]', sentence: 'We are friends.', emoji: '🤝' },
  { word: 'were', parts: 'w[ere]', sentence: 'We were at the beach.', emoji: '🏖️' },
  { word: 'here', parts: 'h[ere]', sentence: 'Come here!', emoji: '👋' },
  { word: 'there', parts: 'th[ere]', sentence: 'The bus is over there.', emoji: '👉' },
  // Unit 10
  { word: 'he', parts: 'h[e]', sentence: 'He can run.', emoji: '🏃' },
  { word: 'she', parts: 'sh[e]', sentence: 'She can jump.', emoji: '🤸' },
  { word: 'we', parts: 'w[e]', sentence: 'We play ball.', emoji: '⚽' },
  { word: 'be', parts: 'b[e]', sentence: 'Be kind.', emoji: '💛' },
  { word: 'me', parts: 'm[e]', sentence: 'Look at me!', emoji: '👀' },
  { word: 'they', parts: 'th[ey]', sentence: 'They swim.', emoji: '🏊' },
  { word: 'their', parts: 'th[ei]r', sentence: 'That is their dog.', emoji: '🐕' },
  { word: 'my', parts: 'm[y]', sentence: 'This is my hat.', emoji: '🧢' },
  { word: 'by', parts: 'b[y]', sentence: 'Sit by me.', emoji: '🛋️' },
  { word: 'you', parts: 'y[ou]', sentence: 'I love you.', emoji: '💖' },
  { word: 'your', parts: 'y[our]', sentence: 'Is this your bag?', emoji: '🎒' },
];

/** Splits "w[a]s" into [{ text: 'w' }, { text: 'a', tricky: true }, { text: 's' }]. */
export function wordParts(parts: string): WordPart[] {
  return [...parts.matchAll(/\[([^\]]+)\]|([^[\]]+)/g)].map((m) =>
    m[1] !== undefined ? { text: m[1], tricky: true } : { text: m[2], tricky: false },
  );
}

export function findTrickyWord(word: string): TrickyWord | undefined {
  return TRICKY_WORDS.find((w) => w.word === word);
}
