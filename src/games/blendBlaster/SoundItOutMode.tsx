import { useState } from 'react';
import { BLEND_LEVELS } from '../../data/curriculum';
import { findDecodableWord, spokenSounds } from '../../data/decodableWords';
import { LevelPicker } from '../../components/LevelPicker';
import type { useSpeech } from '../../hooks/useSpeech';
import { loadLevel, saveLevel } from '../../lib/levels';
import { shuffle } from '../../lib/random';
import { GAME_ID, blendPool, tilesFor } from './rounds';

type Speech = ReturnType<typeof useSpeech>;

/**
 * Learn mode: tap each sound, then blend. The picture stays hidden until the
 * word has been blended, so it can't be read off the picture.
 */
export function SoundItOutMode({ speech }: { speech: Speech }) {
  const { speak } = speech;
  const [level, setLevel] = useState(() => loadLevel(GAME_ID, BLEND_LEVELS));
  const [queue, setQueue] = useState(() => shuffle(BLEND_LEVELS[level].items));
  const [index, setIndex] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [blended, setBlended] = useState(false);

  const word = queue[index];
  const sounds = spokenSounds(word);

  function chooseLevel(next: number) {
    setLevel(next);
    saveLevel(GAME_ID, next);
    setQueue(shuffle(BLEND_LEVELS[next].items));
    setIndex(0);
    setLit(null);
    setBlended(false);
  }

  function nextWord() {
    if (index + 1 < queue.length) setIndex(index + 1);
    else {
      // Back to the start of a fresh shuffle, with earlier levels' words mixed in for review.
      setQueue(shuffle(blendPool(level)));
      setIndex(0);
    }
    setLit(null);
    setBlended(false);
  }

  function tapTile(sound: number) {
    setLit(sound);
    speak(sounds[sound], { rate: 0.7 });
  }

  async function blend() {
    setLit(null);
    await speak(`${sounds.join('... ')}... ${word}!`, { rate: 0.65 });
    setBlended(true);
  }

  return (
    <section className="explore-mode">
      <div className="letter-spotlight">
        <LevelPicker levels={BLEND_LEVELS} value={level} onChange={chooseLevel} />
        <div className="blend-picture" aria-hidden={!blended}>
          {blended ? findDecodableWord(word)?.emoji : '❔'}
        </div>
        <div className="sound-tiles" role="group" aria-label="Sounds in the word">
          {tilesFor(word).map((tile, i) => (
            <button
              key={`${word}-${i}`}
              className={`sound-tile ${lit === tile.sound ? 'lit' : ''}`}
              onClick={() => tapTile(tile.sound)}
              aria-label={`Hear the sound for ${tile.text}`}
            >
              {tile.text}
            </button>
          ))}
        </div>
        <p className="heart-tip">Tap each sound and say it. Then blend them together!</p>
        <div className="spotlight-controls">
          <button className="big-btn sound" onClick={blend}>
            🔗 Blend it
          </button>
          <button className="big-btn word" onClick={nextWord}>
            ➡️ Next word
          </button>
        </div>
      </div>
    </section>
  );
}
