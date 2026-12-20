import type { GameMeta } from '../types/game';
import { LetterSoundsGame } from './letterSounds/LetterSoundsGame';
import { BlendBlasterGame } from './blendBlaster/BlendBlasterGame';
import { WordInvadersGame } from './wordInvaders/WordInvadersGame';
import { MathBlastersGame } from './mathBlasters/MathBlastersGame';

// In the order the school year builds them: sounds, then reading words, then Tricky Words.
export const GAMES: GameMeta[] = [
  {
    id: 'letter-sounds',
    title: 'Alpha Blast',
    tagline: 'Blast through the letter sounds, level by level',
    emoji: '🚀',
    color: '#FF2D6D',
    Component: LetterSoundsGame,
  },
  {
    id: 'blend-words',
    title: 'Blend Blaster',
    tagline: 'Sound out words and blast their pictures!',
    emoji: '🪐',
    color: '#FF8A00',
    Component: BlendBlasterGame,
  },
  {
    id: 'sight-words',
    title: 'Word Invaders',
    tagline: 'Blast the Tricky Words before they land!',
    emoji: '👾',
    color: '#8B3CFF',
    Component: WordInvadersGame,
  },
  {
    id: 'math-blasters',
    title: 'Math Blasters',
    tagline: 'Add and subtract to blast the right answer!',
    emoji: '🛸',
    color: '#00C2A8',
    Component: MathBlastersGame,
  },
];
