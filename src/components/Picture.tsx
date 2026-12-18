import type { ReactElement } from 'react';

/**
 * Drawn pictures for words no emoji shows clearly (there's no igloo emoji,
 * and the usual stand-ins for short i, an iguana or an inchworm, read as
 * "lizard" and "caterpillar"). Data refers to them as "svg:<name>".
 * Each is sized in em so it scales like the emoji around it.
 */
const DRAWINGS: Record<string, ReactElement> = {
  igloo: (
    <svg viewBox="2 20 60 40" width="1.3em" height="0.9em" role="img" aria-label="igloo">
      <ellipse cx="32" cy="54" rx="30" ry="5" fill="#e6f4ff" />
      <path d="M4 52 A28 28 0 0 1 60 52 Z" fill="#f4fbff" stroke="#7fb3d9" strokeWidth="2" />
      <g stroke="#9cc7e6" strokeWidth="1.6" fill="none">
        <path d="M8 43 H56 M14 34 H50 M22 27 H42" />
        <path d="M20 52 V43 M44 52 V43 M14 43 V34 M30 43 V34 M50 43 V34 M24 34 V27 M38 34 V27" />
      </g>
      <path d="M24 52 V44 A8 8 0 0 1 40 44 V52 Z" fill="#2b4a6b" stroke="#7fb3d9" strokeWidth="2" />
    </svg>
  ),
};

/** Shows an emoji, or one of the drawings above for "svg:<name>". */
export function Picture({ emoji }: { emoji: string }) {
  return emoji.startsWith('svg:') ? (DRAWINGS[emoji.slice(4)] ?? null) : <>{emoji}</>;
}
