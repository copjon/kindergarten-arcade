import type { Level } from '../data/curriculum';

interface Props {
  levels: Level[];
  value: number;
  onChange: (index: number) => void;
  disabled?: boolean;
  /** How the items of a level are listed under the picker, e.g. letters joined by spaces. */
  describe?: (level: Level) => string;
  /** Replays the chosen level's intro. */
  onIntro?: () => void;
}

/** A row of level pills, with what the chosen level adds and its school unit underneath. */
export function LevelPicker({ levels, value, onChange, disabled, describe, onIntro }: Props) {
  const current = levels[value];
  return (
    <div className="level-picker">
      <div className="op-filter" role="group" aria-label="Choose a level">
        {levels.map((level, i) => (
          <button
            key={level.name}
            className={`op-pill ${i === value ? 'active' : ''}`}
            onClick={() => i !== value && onChange(i)}
            disabled={disabled}
            aria-pressed={i === value}
          >
            {level.name}
          </button>
        ))}
      </div>
      <p className="level-detail">
        {describe ? `${describe(current)} · ` : ''}
        <span className="level-unit">school {current.unit}</span>
        {onIntro && (
          <button className="intro-replay" onClick={onIntro} disabled={disabled}>
            📘 Intro
          </button>
        )}
      </p>
    </div>
  );
}
