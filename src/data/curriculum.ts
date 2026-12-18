/**
 * Levels follow the kindergarten sequence Metro Nashville Public Schools
 * teaches: the free TN Foundational Skills Curriculum Supplement (TDOE, 2020),
 * which is built on CKLA Skills. Its 10 kindergarten units go:
 *
 *   1–2  listening, syllables, oral blending (no letters yet)
 *   3    m a t d o c g i
 *   4    n h s f v z p e
 *   5    b l r u w j y x, and k as a second spelling of /k/
 *   6    consonant clusters (fr-, -st, ...), letter names, s pronounced /z/
 *   7    digraphs: ch sh th qu ng
 *   8    double letters (ll, ss, ck, ...) and the first Tricky Words
 *   9    capital letters and more Tricky Words
 *   10   long vowels: ee, a_e, i_e, o_e, u_e, and the last Tricky Words
 *
 * Source: the unit Teacher Guides on TDOE's Best for All Central
 * (bestforall.tnedu.gov, Lessons & Learning > ELA > Kindergarten).
 *
 * Each game's levels are cumulative: a level's session draws from its own
 * items plus every earlier level's, leaning on the new ones.
 */
export interface Level {
  /** Short kid-facing name for the picker. */
  name: string;
  /** Where this sits in the school year, for grown-ups. */
  unit: string;
  /** The practice items this level adds (stable ids stored in history). */
  items: string[];
  /** The level intro's opening lesson, said aloud. */
  tip?: string;
  /**
   * Words the intro blends as a demonstration. They're kept out of the quiz
   * (so the intro never reads an answer for the child) and use only sounds
   * taught by then.
   */
  examples?: string[];
}

/** Alpha Blast: letter sounds in the order they're taught (Units 3, 4, 5, 7). */
export const SOUND_LEVELS: Level[] = [
  { name: 'Level 1', unit: 'Unit 3', items: ['m', 'a', 't', 'd', 'o', 'c', 'g', 'i'] },
  { name: 'Level 2', unit: 'Unit 4', items: ['n', 'h', 's', 'f', 'v', 'z', 'p', 'e'] },
  { name: 'Level 3', unit: 'Unit 5', items: ['b', 'l', 'r', 'u', 'w', 'j', 'y', 'x', 'k'] },
  { name: 'Level 4', unit: 'Unit 7', items: ['ch', 'sh', 'th', 'q', 'ng'] },
];

/** Word Invaders: Tricky Words, in the order the Teacher Guides introduce them. */
export const TRICKY_WORD_LEVELS: Level[] = [
  { name: 'Level 1', unit: 'Unit 8', items: ['the', 'a', 'of', 'all', 'from', 'one', 'was'] },
  { name: 'Level 2', unit: 'Unit 9', items: ['when', 'word', 'why', 'to', 'where', 'no', 'I', 'what', 'so'] },
  { name: 'Level 3', unit: 'Unit 9', items: ['which', 'once', 'said', 'says', 'are', 'were', 'here', 'there'] },
  { name: 'Level 4', unit: 'Unit 10', items: ['he', 'she', 'we', 'be', 'me', 'they', 'their', 'my', 'by', 'you', 'your'] },
];

/** Blend Blaster: decodable words, built only from the sounds taught by that unit. */
export const BLEND_LEVELS: Level[] = [
  {
    name: 'Level 1',
    unit: 'Unit 3',
    items: ['cat', 'dog', 'mom', 'dad', 'tag', 'mad'],
    tip: 'Every letter makes a sound. To read a word, say each sound, then blend the sounds together!',
    examples: ['mat', 'dig'],
  },
  {
    name: 'Level 2',
    unit: 'Unit 4',
    items: ['hat', 'pig', 'pan', 'map', 'van', 'pen', 'ten', 'net', 'hen', 'pot', 'pin', 'sad', 'hot', 'cap', 'man'],
    tip: 'New sounds make new words! Say each sound, then blend them together.',
    examples: ['sit', 'fan'],
  },
  {
    name: 'Level 3',
    unit: 'Unit 5',
    items: ['bus', 'bug', 'bed', 'bat', 'mug', 'sun', 'nut', 'tub', 'web', 'log', 'box', 'fox', 'six', 'kid', 'rat', 'leg'],
    tip: 'Even more sounds to read with! Say each sound, then blend.',
    examples: ['rub', 'jog'],
  },
  {
    name: 'Level 4',
    unit: 'Unit 6',
    items: ['frog', 'drum', 'flag', 'crab', 'sled', 'tent', 'plant', 'stop', 'swim', 'milk', 'hand', 'gift'],
    tip: 'Some words have two consonants side by side. Say both sounds, one after the other, then blend!',
    examples: ['trip', 'spin'],
  },
  {
    name: 'Level 5',
    unit: 'Units 7–8',
    items: ['ship', 'fish', 'ring', 'king', 'chick', 'duck', 'sock', 'rock', 'clock', 'shell', 'bell', 'egg', 'dress', 'truck'],
    tip: 'Sometimes two letters make just one sound, like s h in shop, and c k in back. Two letters, one sound!',
    examples: ['shop', 'back'],
  },
  {
    name: 'Level 6',
    unit: 'Unit 10',
    items: ['bee', 'tree', 'feet', 'sheep', 'teeth', 'queen', 'cake', 'plane', 'snake', 'kite', 'bike', 'nine', 'rose', 'bone', 'nose'],
    tip: 'Vowels can say their names! Two e’s say eee. And an e at the end is silent: it makes the vowel before it say its name.',
    examples: ['see', 'make'],
  },
];
