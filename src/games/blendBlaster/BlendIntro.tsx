import { useRef, useState } from 'react';
import { BLEND_LEVELS } from '../../data/curriculum';
import { spokenSounds } from '../../data/decodableWords';
import { LevelIntro, YourTurn, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';
import { Picture } from '../../components/Picture';
import { tilesFor } from './rounds';

type Speech = ReturnType<typeof useSpeech>;

/**
 * A word shown as its sounds flowing into its picture: d · i · g → shovel.
 * Silent until tapped: a tile says its sound, the picture plays the whole
 * blend (each tile lights as its sound is said, then the word).
 */
function BlendDemo({ word, emoji, tip, speech }: { word: string; emoji: string; tip: string; speech: Speech }) {
  const { speak } = speech;
  const [lit, setLit] = useState<number | null>(null);
  const playing = useRef(false);
  const sounds = spokenSounds(word);

  async function blend() {
    if (playing.current) return;
    playing.current = true;
    for (let i = 0; i < sounds.length; i++) {
      setLit(i);
      await speak(sounds[i], { rate: 0.7 });
    }
    setLit(null);
    await speak(`${word}!`, { rate: 0.8 });
    playing.current = false;
  }

  return (
    <>
      <p className="intro-text">{tip}</p>
      <div className="blend-demo">
        <div className="sound-tiles">
          {tilesFor(word).map((tile, i) => (
            <button
              key={i}
              className={`sound-tile ${lit === tile.sound ? 'lit' : ''}`}
              onClick={() => speak(sounds[tile.sound], { rate: 0.7 })}
              aria-label={`Hear the sound for ${tile.text}`}
            >
              {tile.text}
            </button>
          ))}
        </div>
        <span className="blend-arrow" aria-hidden="true">
          ⬇️
        </span>
        <button className="intro-pic-card blend-demo-picture" onClick={blend} aria-label={`Blend ${word}`}>
          <span className="intro-pic-emoji" aria-hidden="true">
            <Picture emoji={emoji} />
          </span>
          <span className="intro-pic-word">{word}</span>
        </button>
      </div>
    </>
  );
}

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

/** The level's reading idea, shown on pictured example words that aren't in the quiz. */
export function BlendIntro({ level, speech, onDone }: Props) {
  const { name, unit, tip = '', examples = [] } = BLEND_LEVELS[level];
  const slides: IntroSlide[] = [
    ...examples.map(
      (ex): IntroSlide => ({ id: ex.word, content: <BlendDemo {...ex} tip={tip} speech={speech} /> }),
    ),
    { id: 'your-turn', content: <YourTurn emoji="📖👆" text="Your turn! Read each word, then blast its picture." /> },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} onDone={onDone} />;
}
