import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SoundItOutMode } from './SoundItOutMode';
import { tilesFor } from './rounds';
import { fakeSpeech } from '../../test/fakeSpeech';

describe('tilesFor', () => {
  it('gives each sound a tile, keeping letter teams together', () => {
    expect(tilesFor('ship').map((t) => t.text)).toEqual(['sh', 'i', 'p']);
  });

  it('puts a silent e on its own tile, tied to its vowel', () => {
    expect(tilesFor('cake')).toEqual([
      { text: 'c', sound: 0 },
      { text: 'a', sound: 1 },
      { text: 'k', sound: 2 },
      { text: 'e', sound: 1 },
    ]);
  });
});

describe('Sound It Out mode', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the picture hidden until the child blends the word', async () => {
    const { speech, speak } = fakeSpeech();
    render(<SoundItOutMode speech={speech} />);
    expect(document.querySelector('.blend-picture')!.textContent).toBe('❔');

    const tiles = screen.getAllByRole('button', { name: /^Hear the sound for/ });
    await userEvent.click(tiles[0]);
    expect(speak).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: /Blend it/ }));
    expect(document.querySelector('.blend-picture')!.textContent).not.toBe('❔');
  });
});
