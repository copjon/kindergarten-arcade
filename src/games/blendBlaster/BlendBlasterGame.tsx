import { useState } from 'react';
import { GameShell } from '../../components/GameShell';
import { VoicePicker } from '../../components/VoicePicker';
import { useSpeech } from '../../hooks/useSpeech';
import { ReadItMode } from './ReadItMode';
import { SoundItOutMode } from './SoundItOutMode';

type Mode = 'read' | 'sound';

export function BlendBlasterGame({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<Mode>('read');
  const speech = useSpeech();

  return (
    <GameShell title="Blend Blaster" emoji="🪐" onExit={onExit} headerExtra={<VoicePicker speech={speech} />}>
      <div className="mode-toggle" role="group" aria-label="Choose a game mode">
        <button
          className={`mode-pill ${mode === 'read' ? 'active' : ''}`}
          onClick={() => setMode('read')}
          aria-pressed={mode === 'read'}
        >
          📖 Read It
        </button>
        <button
          className={`mode-pill ${mode === 'sound' ? 'active' : ''}`}
          onClick={() => setMode('sound')}
          aria-pressed={mode === 'sound'}
        >
          🐢 Sound It Out
        </button>
      </div>

      {mode === 'read' ? <ReadItMode speech={speech} /> : <SoundItOutMode speech={speech} />}
    </GameShell>
  );
}
