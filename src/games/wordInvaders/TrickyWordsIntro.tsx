import { TRICKY_WORD_LEVELS } from '../../data/curriculum';
import { findTrickyWord, trickyExplanation, wordParts } from '../../data/trickyWords';
import { LevelIntro, type IntroSlide } from '../../components/LevelIntro';
import type { useSpeech } from '../../hooks/useSpeech';
import { TrickyWordText } from './TrickyWordText';

type Speech = ReturnType<typeof useSpeech>;

interface Props {
  level: number;
  speech: Speech;
  onDone: () => void;
}

const OPENING =
  'Tricky Words! Most of the letters say their sounds, so sound those out. The underlined part is tricky: it says something different, so remember it!';

/** Each new Tricky Word, with what its tricky part says, the way the Teacher Guides introduce them. */
export function TrickyWordsIntro({ level, speech, onDone }: Props) {
  const { name, unit, items } = TRICKY_WORD_LEVELS[level];
  const slides: IntroSlide[] = [
    {
      id: 'opening',
      say: level === 0 ? OPENING : `${items.length} new Tricky Words! Remember: sound out the regular letters, and remember the tricky part.`,
      content: (
        <>
          <div className="intro-big">
            w<span className="tricky-part">a</span>s
          </div>
          <p className="intro-text">
            Sound out the regular letters. The <span className="tricky-part">underlined</span> part is tricky: remember
            what it says!
          </p>
          <div className="intro-tiles">
            {items.map((w) => (
              <span key={w} className="letter-tile">
                {w}
              </span>
            ))}
          </div>
        </>
      ),
    },
    ...items.map((word): IntroSlide => {
      const info = findTrickyWord(word)!;
      const tricky = wordParts(info.parts).filter((p) => p.tricky);
      const whole = tricky.length === 1 && tricky[0].text === word;
      return {
        id: word,
        say: `${word}. ${trickyExplanation(info)} ${info.sentence}`,
        content: (
          <>
            <div className="intro-picture" aria-hidden="true">
              {info.emoji}
            </div>
            <div className="intro-big">
              <TrickyWordText parts={info.parts} />
            </div>
            <p className="intro-text">
              {whole
                ? 'The whole word is tricky!'
                : tricky.map((p, i) => (
                    <span key={i}>
                      {i > 0 && ' · '}
                      <span className="tricky-part">{p.text}</span> says “{p.says}”
                    </span>
                  ))}
            </p>
            <p className="intro-text">{info.sentence}</p>
          </>
        ),
      };
    }),
    {
      id: 'your-turn',
      say: 'Your turn! Listen for each word, then blast it!',
      content: <p className="intro-text">Your turn! Listen for each word, then blast it! 👾</p>,
    },
  ];
  return <LevelIntro title={name} unit={unit} slides={slides} speech={speech} onDone={onDone} />;
}
