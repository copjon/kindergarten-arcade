import { useState } from 'react';
import { TRICKY_WORDS, findTrickyWord, wordParts } from '../../data/trickyWords';
import { TRICKY_WORD_LEVELS } from '../../data/curriculum';
import type { useSpeech } from '../../hooks/useSpeech';

type Speech = ReturnType<typeof useSpeech>;

function HighlightedSentence({ sentence, word }: { sentence: string; word: string }) {
  const parts = sentence.split(new RegExp(`\\b(${word})\\b`, 'i'));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="sentence-word">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** The word with its tricky part underlined, the way the school's readers print it. */
export function TrickyWordText({ parts }: { parts: string }) {
  return (
    <>
      {wordParts(parts).map((part, i) =>
        part.tricky ? (
          <span key={i} className="tricky-part">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

export function LearnWordsMode({ speech }: { speech: Speech }) {
  const { speak } = speech;
  const [word, setWord] = useState(TRICKY_WORDS[0].word);
  const current = findTrickyWord(word)!;

  const sayIt = () => speak(current.word, { rate: 0.8, pitch: 1.15 });
  const spellIt = () =>
    speak(`${current.word.split('').map((c) => c.toUpperCase()).join(', ')}. ${current.word}!`, { rate: 0.7 });
  const inSentence = () => speak(current.sentence, { rate: 0.85 });

  function select(next: string) {
    setWord(next);
    speak(next, { rate: 0.8, pitch: 1.15 });
  }

  return (
    <section className="explore-mode">
      <div className="letter-spotlight">
        <span className="heart-badge">🧐 Tricky word</span>
        <span className="learn-emoji" aria-hidden="true">
          {current.emoji}
        </span>
        <button className="learn-word" onClick={sayIt} aria-label={`Hear the word ${current.word}`}>
          <TrickyWordText parts={current.parts} />
        </button>
        <p className="learn-sentence">
          <HighlightedSentence sentence={current.sentence} word={current.word} />
        </p>
        <div className="spotlight-controls">
          <button className="big-btn name" onClick={sayIt}>
            🔊 Say it
          </button>
          <button className="big-btn sound" onClick={spellIt}>
            🔤 Spell it
          </button>
          <button className="big-btn word" onClick={inSentence}>
            💬 Sentence
          </button>
        </div>
        <p className="heart-tip">
          Sound out the regular letters. The <span className="tricky-part">underlined</span> part is tricky: it
          doesn't say what you'd expect, so remember it!
        </p>
      </div>

      {TRICKY_WORD_LEVELS.map((level) => (
        <div key={level.name}>
          <h3 className="explore-subhead">
            {level.name} <span className="level-unit">· school {level.unit}</span>
          </h3>
          <div className="word-grid" role="group" aria-label={`${level.name} tricky words`}>
            {level.items.map((w) => (
              <button
                key={w}
                className={`letter-tile ${w === word ? 'active' : ''}`}
                onClick={() => select(w)}
                aria-label={`Word ${w}`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
