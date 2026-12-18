import { SOUND_LEVELS } from '../../data/curriculum';
import { SOUND_CARDS, cardLabel } from '../../data/letters';
import { LevelIntro, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';

type Speech = ReturnType<typeof useSpeech>;

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

/** Meets each new sound, sound first (the way the school does it), with a picture word. */
export function SoundsIntro({ level, speech, onDone }: Props) {
  const { name, unit, items } = SOUND_LEVELS[level];
  const hasTeams = items.some((l) => l.length > 1);
  const opening =
    level === 0
      ? 'Every letter makes a sound. Let’s learn our first sounds!'
      : hasTeams
        ? 'Some sounds are written with two letters. Two letters, one sound! Let’s meet them.'
        : `Let’s learn ${items.length} new sounds!`;

  const slides: IntroSlide[] = [
    {
      id: 'opening',
      say: opening,
      content: (
        <>
          <p className="intro-text">{opening}</p>
          <div className="intro-tiles">
            {items.map((l) => (
              <span key={l} className="letter-tile">
                {cardLabel(l)}
              </span>
            ))}
          </div>
        </>
      ),
    },
    ...items.map((letter): IntroSlide => {
      const card = SOUND_CARDS.find((c) => c.letter === letter)!;
      const picture = card.pictures[0];
      const atEnd = card.soundAt === 'end';
      return {
        id: letter,
        say: atEnd
          ? `${card.sound}. Listen for ${card.sound} at the end of ${picture.word}. ${picture.word}!`
          : `${card.sound}. ${card.sound}, ${picture.word}!`,
        content: (
          <>
            <div className="intro-big">{cardLabel(letter)}</div>
            <div className="intro-picture" aria-hidden="true">
              {picture.emoji}
            </div>
            <p className="intro-text">
              {atEnd ? `Listen at the end: ${picture.word}` : `${picture.word} starts with this sound`}
            </p>
          </>
        ),
      };
    }),
    {
      id: 'your-turn',
      say: 'Your turn! Hear a sound, then find the picture that starts with it.',
      content: <p className="intro-text">Your turn! Hear a sound, then find the picture that starts with it. 🚀</p>,
    },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} speech={speech} onDone={onDone} />;
}
