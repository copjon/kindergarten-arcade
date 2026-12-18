import { useState, type ReactNode } from 'react';

export interface IntroSlide {
  id: string;
  content: ReactNode;
}

interface Props {
  title: string;
  /** For grown-ups: where this level sits in the school year. */
  unit: string;
  slides: IntroSlide[];
  onDone: () => void;
}

/**
 * A short, picture-first walk-through of what a level adds, played before its
 * first session. Nothing is spoken on its own: slides say a sound or word only
 * when the child taps it.
 */
export function LevelIntro({ title, unit, slides, onDone }: Props) {
  const [step, setStep] = useState(0);
  const slide = slides[step];
  const last = step === slides.length - 1;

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

/** The closing slide's content: a picture and a few words, nothing spoken. */
export function YourTurn({ emoji, text }: { emoji: string; text: string }) {
  return (
    <>
      <div className="intro-picture" aria-hidden="true">
        {emoji}
      </div>
      <p className="intro-text">{text}</p>
    </>
  );
}
