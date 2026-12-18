import { useCallback, useEffect, useRef, useState } from 'react';
import { CHEERS, OOPS, pickRandom } from '../../data/phrases';
import { SpeechBubble } from '../../components/SpeechBubble';
import { BlastBurst } from '../../components/BlastBurst';
import { LaserShot } from '../../components/LaserShot';
import type { useSpeech } from '../../hooks/useSpeech';
import { SessionReport, type ItemResult } from '../../components/SessionReport';
import { loadHistory, saveSessionEntry } from '../../lib/history';
import { SLOW_ANSWER_MS } from '../../lib/constants';
import { playBlasterSound, playErrorSound } from '../../lib/sound';
import { FIRST_TRY_POINTS, MAX_SPEED_BONUS, pointsFor, timeBonusFor } from '../../lib/scoring';
import { describeLetter } from '../../lib/itemDisplay';
import { cardLabel } from '../../data/letters';
import { SOUND_LEVELS } from '../../data/curriculum';
import { introSeen, loadLevel, markIntroSeen, saveLevel } from '../../lib/levels';
import { SoundsIntro } from './SoundsIntro';
import { LevelPicker } from '../../components/LevelPicker';
import { GAME_ID, buildRound, newSessionOrder, quizPool, type RoundMode, type RoundOption } from './rounds';
import { Picture } from '../../components/Picture';

const GAME_TITLE = 'Alpha Blast';

type Speech = ReturnType<typeof useSpeech>;

interface Props {
  speech: Speech;
}

const PROMPTS: Record<RoundMode, string> = {
  pickPicture: 'Which picture starts with this sound?',
  pickLetter: 'Which letter does this picture start with?',
};

const now = () => Date.now();

export function PictureMatchMode({ speech }: Props) {
  const { speak } = speech;
  const [level, setLevel] = useState(() => loadLevel(GAME_ID, SOUND_LEVELS));
  const [showIntro, setShowIntro] = useState(() => !introSeen(GAME_ID, level));
  const [sessionOrder, setSessionOrder] = useState(() => newSessionOrder(loadHistory(), level));
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(() => buildRound(sessionOrder[0], undefined, quizPool(level)));
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<Record<string, ItemResult>>({});
  const [missedThisRound, setMissedThisRound] = useState(false);
  const [message, setMessage] = useState(() => PROMPTS[round.mode]);
  const [busy, setBusy] = useState(false);
  const [wrongLetter, setWrongLetter] = useState<string | null>(null);
  const [rightLetter, setRightLetter] = useState<string | null>(null);
  const [shotLetter, setShotLetter] = useState<string | null>(null);
  const [phase, setPhase] = useState<'playing' | 'report'>('playing');
  const [scoreBump, setScoreBump] = useState(false);
  const roundStart = useRef(now());
  const savedRef = useRef(false);

  // Sounds first, as the school teaches it: letter names come later (Unit 6),
  // and some start with a different sound (W "double-you", Y "why", H "aitch").
  const hearLetter = useCallback(() => {
    speak(`Which picture starts with ${round.target.sound}?`, { rate: 0.8, pitch: 1.2 });
  }, [speak, round.target]);

  const hearPicture = useCallback(() => {
    speak(round.picture.word, { rate: 0.85, pitch: 1.2 });
  }, [speak, round.picture]);

  // Say each round's prompt out loud: a non-reader can't use the letter without
  // its sound, and a picture's name (igloo, not "house") is part of the question.
  useEffect(() => {
    if (phase !== 'playing' || showIntro) return;
    const id = setTimeout(round.mode === 'pickPicture' ? hearLetter : hearPicture, 400);
    return () => clearTimeout(id);
  }, [round, phase, showIntro, hearLetter, hearPicture]);

  function startNewSession(nextLevel = level) {
    const order = newSessionOrder(loadHistory(), nextLevel);
    const firstRound = buildRound(order[0], undefined, quizPool(nextLevel));
    setSessionOrder(order);
    setIndex(0);
    setRound(firstRound);
    setScore(0);
    setResults({});
    setMissedThisRound(false);
    setWrongLetter(null);
    setRightLetter(null);
    setShotLetter(null);
    setMessage(PROMPTS[firstRound.mode]);
    setPhase('playing');
    roundStart.current = now();
    savedRef.current = false;
  }

  function chooseLevel(next: number) {
    setLevel(next);
    saveLevel(GAME_ID, next);
    startNewSession(next);
    setShowIntro(!introSeen(GAME_ID, next));
  }

  function finishIntro() {
    markIntroSeen(GAME_ID, level);
    setShowIntro(false);
    startNewSession();
  }

  function advance() {
    const next = index + 1;
    if (next >= sessionOrder.length) {
      setPhase('report');
      return;
    }
    const nextRound = buildRound(sessionOrder[next], undefined, quizPool(level));
    setIndex(next);
    setRound(nextRound);
    setMissedThisRound(false);
    setWrongLetter(null);
    setRightLetter(null);
    setShotLetter(null);
    setMessage(PROMPTS[nextRound.mode]);
    roundStart.current = now();
  }

  async function choose(option: RoundOption) {
    if (busy) return;
    setShotLetter(null);
    requestAnimationFrame(() => setShotLetter(option.letter));
    if (option.letter === round.target.letter) {
      setBusy(true);
      setRightLetter(option.letter);
      playBlasterSound();
      setScoreBump(false);
      requestAnimationFrame(() => setScoreBump(true));
      const timeMs = now() - roundStart.current;
      const bonus = timeBonusFor(timeMs);
      const points = pointsFor(missedThisRound, timeMs);
      setScore((s) => s + points);
      setResults((prev) => ({ ...prev, [option.letter]: { missedFirstTry: missedThisRound, timeMs, points } }));
      setMessage(!missedThisRound && bonus >= MAX_SPEED_BONUS ? 'Lightning fast! ⚡' : pickRandom(CHEERS));
      await speak(`${round.target.sound}, ${round.picture.word}!`, { rate: 0.85, pitch: 1.2 });
      setTimeout(() => {
        setBusy(false);
        advance();
      }, 900);
    } else {
      setWrongLetter(option.letter);
      setMissedThisRound(true);
      setMessage(pickRandom(OOPS));
      playErrorSound();
      setTimeout(() => {
        setWrongLetter(null);
        setShotLetter(null);
      }, 450);
    }
  }

  useEffect(() => {
    if (phase !== 'report' || savedRef.current) return;
    savedRef.current = true;

    const entries = sessionOrder.map((letter) => ({ letter, result: results[letter] })).filter((e) => e.result);
    const missedLetters = entries.filter((e) => e.result.missedFirstTry).map((e) => e.letter);
    const slowLetters = entries
      .filter((e) => !e.result.missedFirstTry && e.result.timeMs > SLOW_ANSWER_MS)
      .map((e) => e.letter);
    const avgTimeMs = entries.length ? entries.reduce((sum, e) => sum + e.result.timeMs, 0) / entries.length : 0;

    saveSessionEntry({
      gameId: GAME_ID,
      gameTitle: GAME_TITLE,
      timestamp: now(),
      score,
      maxScore: sessionOrder.length * (FIRST_TRY_POINTS + MAX_SPEED_BONUS),
      total: sessionOrder.length,
      gotFirstTry: entries.length - missedLetters.length,
      avgTimeMs,
      missedLetters,
      slowLetters,
      items: sessionOrder,
    });
  }, [phase, sessionOrder, results, score]);

  if (phase === 'report') {
    return (
      <SessionReport
        score={score}
        maxScore={sessionOrder.length * (FIRST_TRY_POINTS + MAX_SPEED_BONUS)}
        items={sessionOrder}
        results={results}
        noun="letters"
        perfectMessage="You know every letter sound, fast and confident. Amazing! 🎉"
        describe={describeLetter}
        onPlayAgain={() => startNewSession()}
      />
    );
  }

  if (showIntro) return <SoundsIntro level={level} speech={speech} onDone={finishIntro} />;

  const isPickPicture = round.mode === 'pickPicture';

  return (
    <section className="quiz-mode">
      <SpeechBubble message={message} />

      <div className="quiz-stage">
        <LevelPicker
          levels={SOUND_LEVELS}
          value={level}
          onChange={chooseLevel}
          disabled={busy}
          describe={(l) => l.items.join(' ')}
          onIntro={() => setShowIntro(true)}
        />

        <div className="quiz-progress">
          <span>
            Letter {index + 1} of {sessionOrder.length}
          </span>
          <span className={`quiz-score ${scoreBump ? 'bump' : ''}`}>⭐ {score} pts</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${((index + (rightLetter ? 1 : 0)) / sessionOrder.length) * 100}%` }}
          />
        </div>

        <div className="match-target">
          {isPickPicture ? (
            <button className="match-letter" onClick={hearLetter} aria-label={`Hear the sound for ${round.target.letter}`}>
              {cardLabel(round.target.letter)}
            </button>
          ) : (
            <button className="match-picture" onClick={hearPicture} aria-label={`Hear the word for this picture`}>
              <Picture emoji={round.picture.emoji} />
            </button>
          )}
        </div>
        <p className="quiz-question">
          {isPickPicture ? 'Tap the picture that starts with this sound' : 'Tap the letter this picture starts with'}
        </p>

        <div className={`quiz-options ${isPickPicture ? 'picture-options' : ''}`}>
          {round.options.map((opt) => (
            <button
              key={opt.letter}
              className={`opt ${isPickPicture ? 'picture-opt' : ''} ${rightLetter === opt.letter ? 'right' : ''} ${
                wrongLetter === opt.letter ? 'wrong' : ''
              }`}
              onClick={() => choose(opt)}
              aria-label={isPickPicture ? opt.word : `letter ${opt.letter}`}
            >
              {isPickPicture ? (
                <Picture emoji={opt.emoji!} />
              ) : (
                cardLabel(opt.letter)
              )}
              {shotLetter === opt.letter && <LaserShot />}
              {rightLetter === opt.letter && <BlastBurst />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
