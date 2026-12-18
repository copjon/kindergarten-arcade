import { TRICKY_WORD_LEVELS } from '../../data/curriculum';
import { findTrickyWord, wordParts } from '../../data/trickyWords';
import { LevelIntro, YourTurn, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';
import { TrickyWordText } from './TrickyWordText';

type Speech = ReturnType<typeof useSpeech>;

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

/** "was" with a key under each part: regular letters get 🔊 (sound it out), the tricky one 🧠 (remember it). */
function HowTrickyWordsWork() {
  return (
    <>
      <div className="tricky-key">
        {wordParts('w[a=uh]s').map((p, i) => (
          <div key={i} className="tricky-key-part">
            <span className={`intro-big ${p.tricky ? 'tricky-part' : ''}`}>{p.text}</span>
            <span className="tricky-key-icon">{p.tricky ? '🧠' : '🔊'}</span>
          </div>
        ))}
      </div>
      <p className="intro-text">🔊 sound it out · 🧠 remember it</p>
    </>
  );
}

/** Each new Tricky Word with its picture and its tricky part marked. Tap the word to hear it. */
export function TrickyWordsIntro({ level, speech, onDone }: Props) {
  const { speak } = speech;
  const { name, unit, items } = TRICKY_WORD_LEVELS[level];
  const slides: IntroSlide[] = [
    { id: 'how', content: <HowTrickyWordsWork /> },
    ...items.map((word): IntroSlide => {
      const info = findTrickyWord(word)!;
      const tricky = wordParts(info.parts).filter((p) => p.tricky);
      const whole = tricky.length === 1 && tricky[0].text === word;
      return {
        id: word,
        content: (
          <>
            <div className="intro-picture" aria-hidden="true">
              {info.emoji}
            </div>
            <button
              className="intro-big intro-tap"
              onClick={() => speak(word, { rate: 0.8 })}
              aria-label={`Hear the word ${word}`}
            >
              <TrickyWordText parts={info.parts} />
            </button>
            <p className="intro-text">
              {whole
                ? '🧠 The whole word is tricky!'
                : tricky.map((p, i) => (
                    <span key={i}>
                      {i > 0 && ' · '}🧠 <span className="tricky-part">{p.text}</span> says “{p.says}”
                    </span>
                  ))}
            </p>
            <p className="intro-sentence">{info.sentence}</p>
          </>
        ),
      };
    }),
    { id: 'your-turn', content: <YourTurn emoji="👂👾" text="Your turn! Listen, then blast the word." /> },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} onDone={onDone} />;
}
