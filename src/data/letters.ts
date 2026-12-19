export interface LetterPicture {
  word: string;
  emoji: string;
}

export interface LetterInfo {
  letter: string;
  sound: string;
  pictures: LetterPicture[];
  /** 'end' when words show the sound at the end (fox), because almost none start with it; such letters sit out Picture Match. */
  soundAt?: 'end';
}

// Picture words are chosen to avoid common synonyms that start with a
// different letter (e.g. a soccer ball ⚽ reads as "soccer" as easily as
// "ball", so B uses a baseball ⚾ instead — same letter either way). That
// rules out a gorilla ("monkey"), a jacket ("coat"), a nurse ("doctor"), a
// notebook ("book"), a rabbit ("bunny"), a panda or koala ("bear"), a gift
// ("present"), a rose ("flower"), a ship ("boat"), a chick ("duck"), a
// prince for king, an astronaut ("spaceman"), a ball of yarn and a shushing
// face (it's "shh"). 0️⃣ is out because it reads as the letter O.
// An emoji that isn't clearly one thing (an elevator, a yellow circle, an ox
// that reads as "cow", an elf, a safety vest) is left out too, and so are
// words too hard for a kindergartner (violin). A letter with no clear emoji gets a
// drawing (see components/Picture.tsx).
//
// Every picture word must also *start with the letter's sound*, not just its
// spelling: vowels teach the short sound, so no ice cream for "ih" or eight
// for "eh".
export const LETTERS: LetterInfo[] = [
  {
    letter: 'a',
    sound: 'ah',
    pictures: [
      { word: 'apple', emoji: '🍎' },
      { word: 'ant', emoji: '🐜' },
      { word: 'avocado', emoji: '🥑' },
    ],
  },
  {
    letter: 'b',
    sound: 'buh',
    pictures: [
      { word: 'baseball', emoji: '⚾' },
      { word: 'banana', emoji: '🍌' },
      { word: 'bear', emoji: '🐻' },
      { word: 'bus', emoji: '🚌' },
    ],
  },
  {
    letter: 'c',
    sound: 'kuh',
    pictures: [
      { word: 'cat', emoji: '🐈' },
      { word: 'corn', emoji: '🌽' },
      { word: 'car', emoji: '🚗' },
      { word: 'cake', emoji: '🍰' },
    ],
  },
  {
    letter: 'd',
    sound: 'duh',
    pictures: [
      { word: 'dog', emoji: '🐕' },
      { word: 'duck', emoji: '🦆' },
      { word: 'drum', emoji: '🥁' },
      { word: 'door', emoji: '🚪' },
    ],
  },
  {
    letter: 'e',
    sound: 'eh',
    pictures: [
      { word: 'egg', emoji: '🥚' },
      { word: 'elephant', emoji: '🐘' },
      { word: 'eggplant', emoji: '🍆' },
    ],
  },
  {
    letter: 'f',
    sound: 'fff',
    pictures: [
      { word: 'fish', emoji: '🐟' },
      { word: 'frog', emoji: '🐸' },
      { word: 'flower', emoji: '🌸' },
      { word: 'fire', emoji: '🔥' },
    ],
  },
  {
    letter: 'g',
    sound: 'guh',
    pictures: [
      { word: 'goat', emoji: '🐐' },
      { word: 'guitar', emoji: '🎸' },
      { word: 'grapes', emoji: '🍇' },
    ],
  },
  {
    letter: 'h',
    sound: 'huh',
    pictures: [
      { word: 'hat', emoji: '🎩' },
      { word: 'house', emoji: '🏠' },
      { word: 'hammer', emoji: '🔨' },
      { word: 'horse', emoji: '🐴' },
    ],
  },
  {
    letter: 'i',
    sound: 'ih',
    pictures: [
      // No emoji shows a short-i word clearly (an iguana reads as "lizard", an inchworm as "caterpillar").
      { word: 'igloo', emoji: 'svg:igloo' },
    ],
  },
  {
    letter: 'j',
    sound: 'juh',
    pictures: [
      { word: 'juice', emoji: '🧃' },
      { word: 'jar', emoji: '🫙' },
    ],
  },
  {
    letter: 'k',
    sound: 'kuh',
    pictures: [
      { word: 'kite', emoji: '🪁' },
      { word: 'key', emoji: '🔑' },
      { word: 'kangaroo', emoji: '🦘' },
    ],
  },
  {
    letter: 'l',
    sound: 'lll',
    pictures: [
      { word: 'lion', emoji: '🦁' },
      { word: 'leaf', emoji: '🍁' },
      { word: 'leg', emoji: '🦵' },
      { word: 'lemon', emoji: '🍋' },
    ],
  },
  {
    letter: 'm',
    sound: 'mmm',
    pictures: [
      { word: 'mouse', emoji: '🐭' },
      { word: 'moon', emoji: '🌙' },
      { word: 'monkey', emoji: '🐵' },
      { word: 'map', emoji: '🗺️' },
    ],
  },
  {
    letter: 'n',
    sound: 'nnn',
    pictures: [
      { word: 'nose', emoji: '👃' },
      { word: 'ninja', emoji: '🥷' },
      { word: 'nine', emoji: '9️⃣' },
      { word: 'nest', emoji: '🪺' },
    ],
  },
  {
    letter: 'o',
    sound: 'aw',
    pictures: [
      { word: 'octopus', emoji: '🐙' },
      { word: 'olive', emoji: '🫒' },
    ],
  },
  {
    letter: 'p',
    sound: 'puh',
    pictures: [
      { word: 'pig', emoji: '🐷' },
      { word: 'pizza', emoji: '🍕' },
      { word: 'penguin', emoji: '🐧' },
    ],
  },
  {
    letter: 'q',
    sound: 'kwuh',
    pictures: [
      { word: 'question', emoji: '❓' },
    ],
  },
  {
    letter: 'r',
    sound: 'rrr',
    pictures: [
      { word: 'rainbow', emoji: '🌈' },
      { word: 'robot', emoji: '🤖' },
      { word: 'rocket', emoji: '🚀' },
    ],
  },
  {
    letter: 's',
    sound: 'sss',
    pictures: [
      { word: 'sun', emoji: '☀️' },
      { word: 'snake', emoji: '🐍' },
      { word: 'star', emoji: '⭐' },
      { word: 'sock', emoji: '🧦' },
    ],
  },
  {
    letter: 't',
    sound: 'tuh',
    pictures: [
      { word: 'teeth', emoji: '🦷' },
      { word: 'tiger', emoji: '🐯' },
      { word: 'turtle', emoji: '🐢' },
      { word: 'train', emoji: '🚂' },
    ],
  },
  {
    letter: 'u',
    sound: 'uh',
    pictures: [
      { word: 'umbrella', emoji: '☂️' },
    ],
  },
  {
    letter: 'v',
    sound: 'vvv',
    pictures: [
      { word: 'van', emoji: '🚐' },
      { word: 'volcano', emoji: '🌋' },
    ],
  },
  {
    letter: 'w',
    sound: 'wuh',
    pictures: [
      { word: 'watermelon', emoji: '🍉' },
      { word: 'whale', emoji: '🐳' },
      { word: 'worm', emoji: '🪱' },
      { word: 'window', emoji: '🪟' },
    ],
  },
  {
    letter: 'x',
    sound: 'ks',
    // X-ray starts with the letter name "ex", not /ks/, so X is taught at the end of a word.
    pictures: [
      { word: 'fox', emoji: '🦊' },
      { word: 'box', emoji: '📦' },
      { word: 'six', emoji: '6️⃣' },
    ],
    soundAt: 'end',
  },
  {
    letter: 'y',
    sound: 'yuh',
    pictures: [
      { word: 'yo-yo', emoji: '🪀' },
    ],
  },
  {
    letter: 'z',
    sound: 'zzz',
    pictures: [
      { word: 'zebra', emoji: '🦓' },
    ],
  },
];

/** Letters whose sounds open the same way (c/k/q/x all start with /k/; a "ah" and o "aw"), judged by the sound's first character. */
export function soundsAlike(a: LetterInfo, b: LetterInfo): boolean {
  return a.sound[0] === b.sound[0];
}

export function randomPicture(letter: LetterInfo, avoid?: LetterPicture): LetterPicture {
  const pool = avoid && letter.pictures.length > 1 ? letter.pictures.filter((p) => p.word !== avoid.word) : letter.pictures;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Two letters, one sound: the digraphs taught in TN Foundational Skills
 * Kindergarten Unit 7. They're shown lowercase only (there's no capital
 * pairing to learn), and ng sits out Picture Match like x: no word starts with it.
 */
export const DIGRAPHS: LetterInfo[] = [
  {
    letter: 'ch',
    sound: 'chuh',
    pictures: [
      { word: 'cheese', emoji: '🧀' },
      { word: 'chair', emoji: '🪑' },
      { word: 'cherries', emoji: '🍒' },
      { word: 'chocolate', emoji: '🍫' },
    ],
  },
  {
    letter: 'sh',
    sound: 'shhh',
    pictures: [
      { word: 'sheep', emoji: '🐑' },
      { word: 'shell', emoji: '🐚' },
      { word: 'shark', emoji: '🦈' },
    ],
  },
  {
    letter: 'th',
    sound: 'thh',
    pictures: [
      { word: 'thumb', emoji: '👍' },
      { word: 'three', emoji: '3️⃣' },
    ],
  },
  {
    letter: 'ng',
    sound: 'nng',
    pictures: [
      { word: 'ring', emoji: '💍' },
    ],
    soundAt: 'end',
  },
];

/** Every sound card: the alphabet, then the digraphs. */
export const SOUND_CARDS: LetterInfo[] = [...LETTERS, ...DIGRAPHS];

/** How a sound card is written: "Mm" for a letter, just "ch" for a digraph. */
export function cardLabel(letter: string): string {
  return letter.length > 1 ? letter : letter.toUpperCase() + letter;
}
