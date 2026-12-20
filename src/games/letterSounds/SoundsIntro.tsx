import { SOUND_LEVELS } from '../../data/curriculum';
import { SOUND_CARDS, cardLabel, type LetterInfo } from '../../data/letters';
import { LevelIntro, YourTurn, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';
import { Picture } from '../../components/Picture';

type Speech = ReturnType<typeof useSpeech>;

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

/** The picture word with the sound's letters marked where they are: mouse, fox. */
function MarkedWord({ word, card }: { word: string; card: LetterInfo }) {
  const n = card.letter.length;
  const [before, mark, after] =
    card.soundAt === 'end' ? [word.slice(0, -n), word.slice(-n), ''] : ['', word.slice(0, n), word.slice(n)];
  return (
    <span className="intro-pic-word">
      {before}
      <mark>{mark}</mark>
      {after}
    </span>
  );
}

/** Meets each new sound through its pictures. Tap the letter for its sound, a picture for its word. */
export function SoundsIntro({ level, speech, onDone }: Props) {
  const { speak } = speech;
  const { name, unit, items } = SOUND_LEVELS[level];
  const cards = items.map((l) => SOUND_CARDS.find((c) => c.letter === l)!);

  const slides: IntroSlide[] = [
    {
      id: 'overview',
      content: (
        <>
          <p className="intro-text">New sounds!</p>
          <div className="intro-pic-grid">
            {cards.map((card) => (
              <button
                key={card.letter}
                className="intro-pic-card"
                onClick={() => speak(card.sound, { rate: 0.75 })}
                aria-label={`Hear the sound for ${card.letter}`}
              >
                <span className="intro-pic-emoji" aria-hidden="true">
                  <Picture emoji={card.pictures[0].emoji} />
                </span>
                <span className="intro-pic-letter">{cardLabel(card.letter)}</span>
              </button>
            ))}
          </div>
        </>
      ),
    },
    ...cards.map(
      (card): IntroSlide => ({
        id: card.letter,
        content: (
          <>
            <button
              className="intro-big intro-tap"
              onClick={() => speak(card.sound, { rate: 0.75 })}
              aria-label={`Hear the sound for ${card.letter}`}
            >
              {cardLabel(card.letter)}
            </button>
            <div className="intro-pic-grid">
              {card.pictures.map((p) => (
                <button
                  key={p.word}
                  className="intro-pic-card"
                  onClick={() => speak(p.word, { rate: 0.85 })}
                  aria-label={`Hear ${p.word}`}
                >
                  <span className="intro-pic-emoji" aria-hidden="true">
                    <Picture emoji={p.emoji} />
                  </span>
                  <MarkedWord word={p.word} card={card} />
                </button>
              ))}
            </div>
            {card.soundAt === 'end' && <p className="intro-text">👂 at the end</p>}
          </>
        ),
      }),
    ),
    { id: 'your-turn', content: <YourTurn emoji="🖼️👆" text="Your turn! Find the picture that starts with each sound." /> },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} onDone={onDone} />;
}
