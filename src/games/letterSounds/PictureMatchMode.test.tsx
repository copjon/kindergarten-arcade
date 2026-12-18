import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PictureMatchMode } from './PictureMatchMode';
import { fakeSpeech } from '../../test/fakeSpeech';
import { markIntroSeen } from '../../lib/levels';

describe('Alpha Blast level intro', () => {
  it('meets each new sound, sound first, with a picture word', async () => {
    const { speech, speak } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    expect(screen.getByRole('region', { name: 'Level 1 intro' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Next/ }));
    expect(document.querySelector('.intro-big')!.textContent).toBe('Mm');
    await waitFor(() => expect(speak).toHaveBeenCalledWith('mmm. mmm, mouse!', expect.anything()));
    // No quiz prompt is spoken while the intro is up.
    expect(speak.mock.calls.some(([t]) => t.startsWith('Which picture'))).toBe(false);
  });

  it('introduces ending sounds as heard at the end of the word', async () => {
    localStorage.setItem('arcade.level.letter-sounds', '2');
    const { speech, speak } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    const next = () => screen.getByRole('button', { name: /Next/ });
    while (document.querySelector('.intro-big')?.textContent !== 'Xx') await userEvent.click(next());
    await waitFor(() =>
      expect(speak).toHaveBeenCalledWith('ks. Listen for ks at the end of fox. fox!', expect.anything()),
    );
  });

  it('goes straight to the game once the level has been introduced', () => {
    markIntroSeen('letter-sounds', 0);
    const { speech } = fakeSpeech();
    render(<PictureMatchMode speech={speech} />);
    expect(screen.getByText('Letter 1 of 8')).toBeInTheDocument();
  });
});
