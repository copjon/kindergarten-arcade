import { useEffect, useState, type ReactNode } from 'react';
import type { useSpeech } from '../hooks/useSpeech';

type Speech = ReturnType<typeof useSpeech>;

export interface IntroSlide {
  id: string;
  content: ReactNode;
  /** Said when the slide comes up and on "Hear it again". Slides that speak for themselves (a demo) leave it out. */
  say?: string;
}

interface Props {
  title: string;
  /** For grown-ups: where this level sits in the school year. */
  unit: string;
  slides: IntroSlide[];
  speech: Speech;
  onDone: () => void;
}

/** A short, spoken walk-through of what a level adds, played before its first session. */
export function LevelIntro({ title, unit, slides, speech, onDone }: Props) {
  const { speak } = speech;
  const [step, setStep] = useState(0);
  const slide = slides[step];
  const last = step === slides.length - 1;

  useEffect(() => {
    if (!slide.say) return;
    const id = setTimeout(() => speak(slide.say!, { rate: 0.8 }), 300);
    return () => clearTimeout(id);
  }, [slide, speak]);

  return (
    <section className="level-intro" aria-label={`${title} intro`}>
      <div className="intro-card">
        <p className="intro-title">
          📘 {title} <span className="level-unit">· school {unit}</span>
        </p>
        <div className="intro-content" key={slide.id}>
          {slide.content}
        </div>
        <div className="intro-dots" aria-hidden="true">
          {slides.map((s, i) => (
            <span key={s.id} className={`intro-dot ${i === step ? 'on' : ''}`} />
          ))}
        </div>
        <div className="spotlight-controls">
          {slide.say && (
            <button className="big-btn name" onClick={() => speak(slide.say!, { rate: 0.8 })}>
              🔊 Hear it again
            </button>
          )}
          {step > 0 && (
            <button className="big-btn sound" onClick={() => setStep(step - 1)}>
              ⬅️ Back
            </button>
          )}
          <button className="big-btn word" onClick={() => (last ? onDone() : setStep(step + 1))}>
            {last ? "Let's play! 🚀" : 'Next ➡️'}
          </button>
        </div>
        {!last && (
          <button className="intro-skip" onClick={onDone}>
            Skip intro
          </button>
        )}
      </div>
    </section>
  );
}
