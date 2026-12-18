export interface TrickyWord {
  word: string;
  /**
   * The word with its tricky part(s) in [brackets], as the TN Foundational
   * Skills Teacher Guides mark them: the rest reads just as it sounds. "w[a]s"
   * is read /w/ /u/ /z/: only the 'a' breaks the rules. After an = is what
   * the tricky part says instead ("w[a=uh]s"). A word in brackets whole
   * ("[one]") is tricky all the way through.
   */
  parts: string;
  sentence: string;
  emoji: string;
}

export interface WordPart {
  text: string;
  tricky: boolean;
  /** What a tricky part says instead of what its letters suggest. */
  says?: string;
}

/**
 * Tricky Words (school Units 8–10). The school doesn't teach these as whole
 * shapes to memorize: children sound out the regular part and remember only
 * the tricky part. Level order lives in TRICKY_WORD_LEVELS (curriculum.ts).
 */
export const TRICKY_WORDS: TrickyWord[] = [
  // Unit 8
  { word: 'the', parts: 'th[e=uh]', sentence: 'Pet the dog.', emoji: '🐶' },
  { word: 'a', parts: '[a]', sentence: 'I see a cat.', emoji: '🐱' },
  { word: 'of', parts: '[o=uh][f=vvv]', sentence: 'A cup of milk.', emoji: '🥛' },
  { word: 'all', parts: '[a=aw]ll', sentence: 'We all clap.', emoji: '👏' },
  { word: 'from', parts: 'fr[o=uh]m', sentence: 'A gift from Mom.', emoji: '🎁' },
  { word: 'one', parts: '[one]', sentence: 'I have one hat.', emoji: '☝️' },
  { word: 'was', parts: 'w[a=uh]s', sentence: 'The dog was hot.', emoji: '🥵' },
  // Unit 9
  { word: 'when', parts: '[wh=wuh]en', sentence: 'When can we go?', emoji: '⏰' },
  { word: 'word', parts: 'w[or=er]d', sentence: 'Read the word.', emoji: '📖' },
  { word: 'why', parts: '[wh=wuh][y=eye]', sentence: 'Why is it wet?', emoji: '🤔' },
  { word: 'to', parts: 't[o=ooo]', sentence: 'We go to the park.', emoji: '🌳' },
  { word: 'where', parts: '[wh=wuh][ere=air]', sentence: 'Where is the cat?', emoji: '🔍' },
  { word: 'no', parts: 'n[o=oh]', sentence: 'No, thank you!', emoji: '🙅' },
  { word: 'I', parts: '[I]', sentence: 'I like to play.', emoji: '🙋' },
  { word: 'what', parts: '[wh=wuh][a=uh]t', sentence: 'What is that?', emoji: '🧐' },
  { word: 'so', parts: 's[o=oh]', sentence: 'I am so happy!', emoji: '😄' },
  { word: 'which', parts: '[wh=wuh]ich', sentence: 'Which one is red?', emoji: '🤷' },
  { word: 'once', parts: '[once]', sentence: 'Once upon a time...', emoji: '🏰' },
  { word: 'said', parts: 's[ai=eh]d', sentence: 'Mom said yes.', emoji: '💬' },
  { word: 'says', parts: 's[ay=eh]s', sentence: 'The cow says moo.', emoji: '🐄' },
  { word: 'are', parts: '[are]', sentence: 'We are friends.', emoji: '🤝' },
  { word: 'were', parts: 'w[ere=er]', sentence: 'We were at the beach.', emoji: '🏖️' },
  { word: 'here', parts: 'h[ere=ear]', sentence: 'Come here!', emoji: '👋' },
  { word: 'there', parts: 'th[ere=air]', sentence: 'The bus is over there.', emoji: '👉' },
  // Unit 10
  { word: 'he', parts: 'h[e=eee]', sentence: 'He can run.', emoji: '🏃' },
  { word: 'she', parts: 'sh[e=eee]', sentence: 'She can jump.', emoji: '🤸' },
  { word: 'we', parts: 'w[e=eee]', sentence: 'We play ball.', emoji: '⚽' },
  { word: 'be', parts: 'b[e=eee]', sentence: 'Be kind.', emoji: '💛' },
  { word: 'me', parts: 'm[e=eee]', sentence: 'Look at me!', emoji: '👀' },
  { word: 'they', parts: 'th[ey=ay]', sentence: 'They swim.', emoji: '🏊' },
  { word: 'their', parts: 'th[ei=air]r', sentence: 'That is their dog.', emoji: '🐕' },
  { word: 'my', parts: 'm[y=eye]', sentence: 'This is my hat.', emoji: '🧢' },
  { word: 'by', parts: 'b[y=eye]', sentence: 'Sit by me.', emoji: '🛋️' },
  { word: 'you', parts: 'y[ou=ooo]', sentence: 'I love you.', emoji: '💖' },
  { word: 'your', parts: 'y[our=or]', sentence: 'Is this your bag?', emoji: '🎒' },
];

/** Splits "w[a=uh]s" into [{ text: 'w' }, { text: 'a', tricky: true, says: 'uh' }, { text: 's' }]. */
export function wordParts(parts: string): WordPart[] {
  return [...parts.matchAll(/\[([^\]=]+)(?:=([^\]]+))?\]|([^[\]]+)/g)].map((m) =>
    m[1] !== undefined
      ? { text: m[1], tricky: true, ...(m[2] ? { says: m[2] } : {}) }
      : { text: m[3], tricky: false },
  );
}

/** Spelled with letter names for speech: "wh" → "W, H". */
const letterNames = (text: string) => text.toUpperCase().split('').join(', ');

/**
 * How the intro explains a Tricky Word, as the Teacher Guides do: name the
 * tricky letters and what they say. "In was, the A says uh."
 */
export function trickyExplanation(word: TrickyWord): string {
  const tricky = wordParts(word.parts).filter((p) => p.tricky);
  if (tricky.length === 1 && tricky[0].text === word.word) return `The whole word ${word.word} is tricky!`;
  const pieces = tricky.map((p) => {
    const which = p.text.length > 1 ? `the letters ${letterNames(p.text)}` : `the ${letterNames(p.text)}`;
    return p.says ? `${which} ${p.text.length > 1 ? 'say' : 'says'} ${p.says}` : `${which} is tricky`;
  });
  return `In ${word.word}, ${pieces.join(', and ')}.`;
}

export function findTrickyWord(word: string): TrickyWord | undefined {
  return TRICKY_WORDS.find((w) => w.word === word);
}
