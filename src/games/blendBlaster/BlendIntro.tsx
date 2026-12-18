import { useCallback, useEffect, useRef, useState } from 'react';
import { BLEND_LEVELS } from '../../data/curriculum';
import { spokenSounds } from '../../data/decodableWords';
import { LevelIntro, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';
import { tilesFor } from './rounds';

type Speech = ReturnType<typeof useSpeech>;

/** Models blending, "I do" style: light each sound as it's said, then say the word. */
function BlendDemo({ word, speech }: { word: string; speech: Speech }) {
  const { speak } = speech;
  const [lit, setLit] = useState<number | null>(null);
  const [blended, setBlended] = useState(false);
  // Each run gets a token; starting a new run (or leaving the slide) cancels the old one.
  const current = useRef<{ cancelled: boolean } | null>(null);

  const play = useCallback(async () => {
    if (current.current) current.current.cancelled = true;
    const token = { cancelled: false };
    current.current = token;
    const sounds = spokenSounds(word);
    setBlended(false);
    for (let i = 0; i < sounds.length; i++) {
      if (token.cancelled) return;
      setLit(i);
      await speak(sounds[i], { rate: 0.7 });
    }
    if (token.cancelled) return;
    setLit(null);
    setBlended(true);
    await speak(`${word}!`, { rate: 0.8 });
  }, [speak, word]);

  useEffect(() => {
    const timer = setTimeout(play, 300);
    const ref = current;
    return () => {
      clearTimeout(timer);
      if (ref.current) ref.current.cancelled = true; // stop a demo that's mid-way when the slide changes
    };
  }, [play]);

  return (
    <>
      <div className="sound-tiles">
        {tilesFor(word).map((tile, i) => (
          <span key={i} className={`sound-tile ${lit === tile.sound ? 'lit' : ''}`}>
            {tile.text}
          </span>
        ))}
      </div>
      <p className="intro-text blend-demo-result">{blended ? `${word}!` : 'Say each sound…'}</p>
      <button className="big-btn sound" onClick={play}>
        ▶️ Show me again
      </button>
    </>
  );
}

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

/** The level's reading lesson, then blending demonstrated on words that aren't in the quiz. */
export function BlendIntro({ level, speech, onDone }: Props) {
  const { name, unit, tip = '', examples = [] } = BLEND_LEVELS[level];
  const slides: IntroSlide[] = [
    { id: 'tip', say: tip, content: <p className="intro-text">{tip}</p> },
    ...examples.map((word): IntroSlide => ({ id: word, content: <BlendDemo word={word} speech={speech} /> })),
    {
      id: 'your-turn',
      say: 'Your turn! Read each word, then blast its picture.',
      content: <p className="intro-text">Your turn! Read each word, then blast its picture. 📖</p>,
    },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} speech={speech} onDone={onDone} />;
}
