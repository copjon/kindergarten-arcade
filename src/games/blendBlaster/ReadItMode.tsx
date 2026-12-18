import { useEffect, useRef, useState } from 'react';
import { CHEERS, pickRandom } from '../../data/phrases';
import { BLEND_LEVELS } from '../../data/curriculum';
import { findDecodableWord, spokenSounds } from '../../data/decodableWords';
import { SpeechBubble } from '../../components/SpeechBubble';
import { BlastBurst } from '../../components/BlastBurst';
import { LaserShot } from '../../components/LaserShot';
import { LevelPicker } from '../../components/LevelPicker';
import { SessionReport, type ItemResult } from '../../components/SessionReport';
import type { useSpeech } from '../../hooks/useSpeech';
import { loadHistory, saveSessionEntry } from '../../lib/history';
import { SLOW_ANSWER_MS } from '../../lib/constants';
import { introSeen, loadLevel, markIntroSeen, saveLevel } from '../../lib/levels';
import { BlendIntro } from './BlendIntro';
import { playBlasterSound, playErrorSound } from '../../lib/sound';
import { FIRST_TRY_POINTS, MAX_SPEED_BONUS, pointsFor, timeBonusFor } from '../../lib/scoring';
import { describeDecodable } from '../../lib/itemDisplay';
import { GAME_ID, blendPool, buildOptions, pickSessionWords } from './rounds';

type Speech = ReturnType<typeof useSpeech>;

const GAME_TITLE = 'Blend Blaster';
const HINT_AFTER_MISSES = 2;
const PROMPT = 'Read the word, then blast its picture! 📖';

const now = () => Date.now();
const emojiFor = (word: string) => findDecodableWord(word)?.emoji ?? '❓';

/**
 * The word is shown, never said: reading it is the whole point. "Sound it
 * out" says each sound on its own and leaves the blending to the child; it
 * counts as help, like a miss, so the word comes back for more practice.
 */
export function ReadItMode({ speech }: { speech: Speech }) {
  const { speak } = speech;
  const [level, setLevel] = useState(() => loadLevel(GAME_ID, BLEND_LEVELS));
  const [showIntro, setShowIntro] = useState(() => !introSeen(GAME_ID, level));
  const [words, setWords] = useState(() => pickSessionWords(loadHistory(), level));
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState(() => buildOptions(words[0], blendPool(level)));
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<Record<string, ItemResult>>({});
  const [misses, setMisses] = useState(0);
  const [helped, setHelped] = useState(false);
  const [message, setMessage] = useState(PROMPT);
  const [busy, setBusy] = useState(false);
  const [wrongWord, setWrongWord] = useState<string | null>(null);
  const [hitWord, setHitWord] = useState<string | null>(null);
  const [shotWord, setShotWord] = useState<string | null>(null);
  const [scoreBump, setScoreBump] = useState(false);
  const [phase, setPhase] = useState<'playing' | 'report'>('playing');
  const roundStart = useRef(now());
  const savedRef = useRef(false);

  const target = words[index];
  const maxScore = words.length * (FIRST_TRY_POINTS + MAX_SPEED_BONUS);

  useEffect(() => {
    if (phase !== 'playing' || index !== 0 || showIntro) return;
    const id = setTimeout(() => speak('Read the word. Then find its picture!', { rate: 0.9 }), 400);
    return () => clearTimeout(id);
  }, [speak, index, phase, words, showIntro]);

  function resetRoundState() {
    setMisses(0);
    setHelped(false);
    setWrongWord(null);
    setHitWord(null);
    setShotWord(null);
    setMessage(PROMPT);
    roundStart.current = now();
  }

  function startNewSession(nextLevel = level) {
    const nextWords = pickSessionWords(loadHistory(), nextLevel);
    setWords(nextWords);
    setIndex(0);
    setOptions(buildOptions(nextWords[0], blendPool(nextLevel)));
    setScore(0);
    setResults({});
    setBusy(false);
    setPhase('playing');
    savedRef.current = false;
    resetRoundState();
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
    if (next >= words.length) {
      setPhase('report');
      return;
    }
    setIndex(next);
    setOptions(buildOptions(words[next], blendPool(level)));
    resetRoundState();
  }

  function soundItOut() {
    setHelped(true);
    setMessage('Say each sound, then blend them together! 🐢');
    speak(spokenSounds(target).join('... '), { rate: 0.6 });
  }

  async function choose(word: string) {
    if (busy) return;
    setShotWord(null);
    requestAnimationFrame(() => setShotWord(word));

    if (word !== target) {
      setMisses((m) => m + 1);
      setWrongWord(word);
      setMessage(`That's ${word}. Sound it out again! 🐢`);
      playErrorSound();
      speak(`That's ${word}. Try again!`, { rate: 0.85 });
      setTimeout(() => {
        setWrongWord(null);
        setShotWord(null);
      }, 450);
      return;
    }

    setBusy(true);
    setHitWord(word);
    playBlasterSound();
    setScoreBump(false);
    requestAnimationFrame(() => setScoreBump(true));

    const missed = misses > 0 || helped;
    const timeMs = now() - roundStart.current;
    const points = pointsFor(missed, timeMs);
    setScore((s) => s + points);
    setResults((prev) => ({ ...prev, [word]: { missedFirstTry: missed, timeMs, points } }));
    setMessage(!missed && timeBonusFor(timeMs) >= MAX_SPEED_BONUS ? 'Super reader! ⚡' : pickRandom(CHEERS));

    // Model the blend: each sound, then the whole word.
    await speak(`${spokenSounds(word).join(', ')}... ${word}!`, { rate: 0.8, pitch: 1.15 });
    setTimeout(() => {
      setBusy(false);
      advance();
    }, 600);
  }

  useEffect(() => {
    if (phase !== 'report' || savedRef.current) return;
    savedRef.current = true;

    const entries = words.map((word) => ({ word, result: results[word] })).filter((e) => e.result);
    const missedWords = entries.filter((e) => e.result.missedFirstTry).map((e) => e.word);
    const slowWords = entries
      .filter((e) => !e.result.missedFirstTry && e.result.timeMs > SLOW_ANSWER_MS)
      .map((e) => e.word);
    const avgTimeMs = entries.length ? entries.reduce((sum, e) => sum + e.result.timeMs, 0) / entries.length : 0;

    saveSessionEntry({
      gameId: GAME_ID,
      gameTitle: GAME_TITLE,
      timestamp: now(),
      score,
      maxScore,
      total: words.length,
      gotFirstTry: entries.length - missedWords.length,
      avgTimeMs,
      missedLetters: missedWords,
      slowLetters: slowWords,
      items: words,
    });
  }, [phase, words, results, score, maxScore]);

  if (phase === 'report') {
    return (
      <SessionReport
        score={score}
        maxScore={maxScore}
        items={words}
        results={results}
        noun="words"
        perfectMessage="You read every word all by yourself! 📚🎉"
        describe={describeDecodable}
        onPlayAgain={() => startNewSession()}
      />
    );
  }

  if (showIntro) return <BlendIntro level={level} speech={speech} onDone={finishIntro} />;

  const showHint = misses >= HINT_AFTER_MISSES && !hitWord;

  return (
    <section className="quiz-mode">
      <SpeechBubble message={message} />

      <div className="quiz-stage">
        <LevelPicker
          levels={BLEND_LEVELS}
          value={level}
          onChange={chooseLevel}
          disabled={busy}
          onIntro={() => setShowIntro(true)}
        />

        <div className="quiz-progress">
          <span>
            Word {index + 1} of {words.length}
          </span>
          <span className={`quiz-score ${scoreBump ? 'bump' : ''}`}>⭐ {score} pts</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((index + (hitWord ? 1 : 0)) / words.length) * 100}%` }} />
        </div>

        <div className="match-target">
          <div className="blend-word">
            {target}
          </div>
        </div>
        <div className="invader-controls">
          <button className="big-btn sound" onClick={soundItOut} disabled={busy}>
            🐢 Sound it out
          </button>
        </div>
        <p className="quiz-question">Tap the picture of the word</p>

        <div className="quiz-options picture-options">
          {options.map((word) => (
            <button
              key={word}
              className={`opt picture-opt ${hitWord === word ? 'right' : ''} ${wrongWord === word ? 'wrong' : ''} ${
                showHint && word === target ? 'hint' : ''
              }`}
              onClick={() => choose(word)}
              aria-label={`picture ${word}`}
            >
              {emojiFor(word)}
              {shotWord === word && <LaserShot />}
              {hitWord === word && <BlastBurst />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
