import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PictureMatchMode } from './PictureMatchMode';
import { fakeSpeech } from '../../test/fakeSpeech';
import { markIntroSeen } from '../../lib/levels';

describe('Alpha Blast level intro', () => {
  it('meets each new sound through its pictures, silent until tapped', async () => {
    const { speech, speak } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    expect(screen.getByRole('region', { name: 'Level 1 intro' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Next/ }));
    expect(document.querySelector('.intro-big')!.textContent).toBe('Mm');
    for (const word of ['mouse', 'moon', 'monkey', 'map']) {
      expect(screen.getByRole('button', { name: `Hear ${word}` })).toBeInTheDocument();
    }
    // Each picture word shows where the sound is: the m of mouse is marked.
    expect(document.querySelector('.intro-pic-word mark')!.textContent).toBe('m');
    await new Promise((r) => setTimeout(r, 500));
    expect(speak).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Hear the sound for m' }));
    expect(speak).toHaveBeenLastCalledWith('mmm', expect.anything());
    await userEvent.click(screen.getByRole('button', { name: 'Hear mouse' }));
    expect(speak).toHaveBeenLastCalledWith('mouse', expect.anything());
  });

  it('marks ending sounds at the end of the picture words', async () => {
    localStorage.setItem('arcade.level.letter-sounds', '2');
    const { speech } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    const next = () => screen.getByRole('button', { name: /Next/ });
    while (document.querySelector('.intro-big')?.textContent !== 'Xx') await userEvent.click(next());
    const fox = screen.getByRole('button', { name: 'Hear fox' });
    expect(fox.querySelector('mark')!.textContent).toBe('x');
    expect(fox.textContent).toContain('fox');
  });

  it('goes straight to the game once the level has been introduced', () => {
    markIntroSeen('letter-sounds', 0);
    const { speech } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    expect(screen.getByText('Letter 1 of 8')).toBeInTheDocument();
  });
});
