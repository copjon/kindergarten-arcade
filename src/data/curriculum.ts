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
  /** The level intro's lesson, in a few words shown above its examples. */
  tip?: string;
  /**
   * Pictured words the intro shows blended. They're kept out of the quiz (so
   * the intro never gives away an answer) and use only sounds taught by then.
   */
  examples?: { word: string; emoji: string }[];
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
    tip: 'Say each sound, then blend!',
    examples: [
      { word: 'dig', emoji: '⛏️' },
      { word: 'dot', emoji: '🔴' },
    ],
  },
  {
    name: 'Level 2',
    unit: 'Unit 4',
    items: ['hat', 'pig', 'pan', 'map', 'van', 'pen', 'ten', 'net', 'hen', 'pot', 'pin', 'sad', 'hot', 'cap', 'man'],
    tip: 'New sounds, new words!',
    examples: [
      { word: 'nap', emoji: '😴' },
      { word: 'zip', emoji: '🤐' },
    ],
  },
  {
    name: 'Level 3',
    unit: 'Unit 5',
    items: ['bus', 'bug', 'bed', 'bat', 'mug', 'sun', 'nut', 'tub', 'web', 'log', 'box', 'fox', 'six', 'kid', 'rat', 'leg'],
    tip: 'More new sounds!',
    examples: [
      { word: 'yum', emoji: '😋' },
      { word: 'cub', emoji: '🐻' },
    ],
  },
  {
    name: 'Level 4',
    unit: 'Unit 6',
    items: ['frog', 'drum', 'flag', 'crab', 'sled', 'tent', 'plant', 'stop', 'swim', 'milk', 'hand', 'gift'],
    tip: 'Two consonants together: say both!',
    examples: [
      { word: 'grin', emoji: '😁' },
      { word: 'drip', emoji: '💧' },
    ],
  },
  {
    name: 'Level 5',
    unit: 'Units 7–8',
    items: ['ship', 'fish', 'ring', 'king', 'chick', 'duck', 'sock', 'rock', 'clock', 'shell', 'bell', 'egg', 'dress', 'truck'],
    tip: 'Two letters, one sound!',
    examples: [
      { word: 'cash', emoji: '💵' },
      { word: 'lock', emoji: '🔒' },
    ],
  },
  {
    name: 'Level 6',
    unit: 'Unit 10',
    items: ['bee', 'tree', 'feet', 'sheep', 'teeth', 'queen', 'cake', 'plane', 'snake', 'kite', 'bike', 'nine', 'rose', 'bone', 'nose'],
    tip: 'Vowels say their names!',
    examples: [
      { word: 'green', emoji: '🟢' },
      { word: 'smile', emoji: '😊' },
    ],
  },
];
