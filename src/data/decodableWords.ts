import { SOUND_CARDS } from './letters';

export interface DecodableWord {
  word: string;
  emoji: string;
}

/**
 * Picture words a child can sound out. Which level each belongs to is in
 * BLEND_LEVELS (curriculum.ts). Reading a word and matching it to a picture
 * tolerates a loose picture (a princess for "queen") far better than the
 * reverse, but each picture still has to be clearly that word.
 */
export const DECODABLE_WORDS: DecodableWord[] = [
  // Unit 3: m a t d o c g i
  { word: 'cat', emoji: '🐈' },
  { word: 'dog', emoji: '🐕' },
  { word: 'mom', emoji: '👩' },
  { word: 'dad', emoji: '👨' },
  { word: 'tag', emoji: '🏷️' },
  { word: 'mad', emoji: '😠' },
  // Unit 4: + n h s f v z p e
  { word: 'hat', emoji: '🎩' },
  { word: 'pig', emoji: '🐷' },
  { word: 'pan', emoji: '🍳' },
  { word: 'map', emoji: '🗺️' },
  { word: 'van', emoji: '🚐' },
  { word: 'pen', emoji: '🖊️' },
  { word: 'ten', emoji: '🔟' },
  { word: 'net', emoji: '🥅' },
  { word: 'hen', emoji: '🐔' },
  { word: 'pot', emoji: '🍲' },
  { word: 'pin', emoji: '📌' },
  { word: 'sad', emoji: '😢' },
  { word: 'hot', emoji: '🥵' },
  { word: 'cap', emoji: '🧢' },
  { word: 'man', emoji: '🧔' },
  // Unit 5: + b l r u w j y x k
  { word: 'bus', emoji: '🚌' },
  { word: 'bug', emoji: '🐛' },
  { word: 'bed', emoji: '🛏️' },
  { word: 'bat', emoji: '🦇' },
  { word: 'mug', emoji: '☕' },
  { word: 'sun', emoji: '☀️' },
  { word: 'nut', emoji: '🥜' },
  { word: 'tub', emoji: '🛁' },
  { word: 'web', emoji: '🕸️' },
  { word: 'log', emoji: '🪵' },
  { word: 'box', emoji: '📦' },
  { word: 'fox', emoji: '🦊' },
  { word: 'six', emoji: '6️⃣' },
  { word: 'kid', emoji: '🧒' },
  { word: 'rat', emoji: '🐀' },
  { word: 'leg', emoji: '🦵' },
  // Unit 6: consonant clusters
  { word: 'frog', emoji: '🐸' },
  { word: 'drum', emoji: '🥁' },
  { word: 'flag', emoji: '🚩' },
  { word: 'crab', emoji: '🦀' },
  { word: 'sled', emoji: '🛷' },
  { word: 'tent', emoji: '⛺' },
  { word: 'plant', emoji: '🪴' },
  { word: 'stop', emoji: '🛑' },
  { word: 'swim', emoji: '🏊' },
  { word: 'milk', emoji: '🥛' },
  { word: 'hand', emoji: '✋' },
  { word: 'gift', emoji: '🎁' },
  // Units 7–8: digraphs and double letters
  { word: 'ship', emoji: '🚢' },
  { word: 'fish', emoji: '🐟' },
  { word: 'ring', emoji: '💍' },
  { word: 'king', emoji: '🤴' },
  { word: 'chick', emoji: '🐤' },
  { word: 'duck', emoji: '🦆' },
  { word: 'sock', emoji: '🧦' },
  { word: 'rock', emoji: '🪨' },
  { word: 'clock', emoji: '🕐' },
  { word: 'shell', emoji: '🐚' },
  { word: 'bell', emoji: '🔔' },
  { word: 'egg', emoji: '🥚' },
  { word: 'dress', emoji: '👗' },
  { word: 'truck', emoji: '🚚' },
  // Unit 10: long vowels (ee, a_e, i_e, o_e)
  { word: 'bee', emoji: '🐝' },
  { word: 'tree', emoji: '🌳' },
  { word: 'feet', emoji: '🦶' },
  { word: 'sheep', emoji: '🐑' },
  { word: 'teeth', emoji: '🦷' },
  { word: 'queen', emoji: '👸' },
  { word: 'cake', emoji: '🎂' },
  { word: 'plane', emoji: '✈️' },
  { word: 'snake', emoji: '🐍' },
  { word: 'kite', emoji: '🪁' },
  { word: 'bike', emoji: '🚲' },
  { word: 'nine', emoji: '9️⃣' },
  { word: 'rose', emoji: '🌹' },
  { word: 'bone', emoji: '🦴' },
  { word: 'nose', emoji: '👃' },
];

export function findDecodableWord(word: string): DecodableWord | undefined {
  return DECODABLE_WORDS.find((w) => w.word === word);
}

/** Spellings that stand for one sound, longest first so "ck" wins over "c". */
const TEAMS = ['qu', 'ch', 'sh', 'th', 'ng', 'ck', 'ee', 'll', 'ss', 'gg', 'ff', 'zz'];
const VOWELS = 'aeiou';

/**
 * The spellings of each sound in a word, in order, as the school writes them:
 * "ship" → sh·i·p, "duck" → d·u·ck, and a silent-e word keeps the vowel and
 * its e together: "cake" → c·a_e·k.
 */
export function soundSpellings(word: string): string[] {
  let body = word;
  let magicVowel = -1;
  // vowel + one consonant + final e (cake, kite, rose): the e is silent and makes the vowel long.
  if (/[aeiou][^aeiou]e$/.test(word) && !word.endsWith('ee')) {
    body = word.slice(0, -1);
    magicVowel = body.length - 2;
  }
  const out: string[] = [];
  for (let i = 0; i < body.length; ) {
    const team = TEAMS.find((t) => body.startsWith(t, i));
    if (team) {
      out.push(team);
      i += team.length;
    } else {
      out.push(i === magicVowel && VOWELS.includes(body[i]) ? `${body[i]}_e` : body[i]);
      i += 1;
    }
  }
  return out;
}

const EXTRA_SOUNDS: Record<string, string> = {
  qu: 'kwuh',
  ck: 'kuh',
  ee: 'eee',
  ll: 'lll',
  ss: 'sss',
  gg: 'guh',
  ff: 'fff',
  zz: 'zzz',
  a_e: 'ay',
  i_e: 'eye',
  o_e: 'oh',
  u_e: 'yoo',
  e_e: 'eee',
};

/** How each sound in a word is said on its own, for sounding a word out slowly. */
export function spokenSounds(word: string): string[] {
  return soundSpellings(word).map(
    (s) => EXTRA_SOUNDS[s] ?? SOUND_CARDS.find((c) => c.letter === s)?.sound ?? s,
  );
}
