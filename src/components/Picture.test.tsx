import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Picture } from './Picture';
import { SOUND_CARDS } from '../data/letters';
import { DECODABLE_WORDS } from '../data/decodableWords';

describe('Picture', () => {
  it('shows an emoji as text', () => {
    const { container } = render(<Picture emoji="🐈" />);
    expect(container.textContent).toBe('🐈');
  });

  it('draws every "svg:" picture the data asks for', () => {
    const drawn = [
      ...SOUND_CARDS.flatMap((c) => c.pictures.map((p) => p.emoji)),
      ...DECODABLE_WORDS.map((w) => w.emoji),
    ].filter((e) => e.startsWith('svg:'));
    expect(drawn).toContain('svg:igloo');
    for (const emoji of drawn) {
      const { container, unmount } = render(<Picture emoji={emoji} />);
      expect(container.querySelector('svg'), emoji).not.toBeNull();
      unmount();
    }
  });
});
