import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InvadersMode } from './InvadersMode';
import { fakeSpeech } from '../../test/fakeSpeech';
import { markIntroSeen } from '../../lib/levels';

async function startGame() {
  markIntroSeen('sight-words', 0);
  const { speech, speak } = fakeSpeech();
  render(<InvadersMode speech={speech} />);
  // The round starts by speaking the target word on its own.
  await waitFor(() => expect(speak).toHaveBeenCalled());
  const target = speak.mock.calls[0][0];
  const invaders = screen.getAllByRole('button', { name: /^word / });
  const wrong = invaders.filter((b) => b.textContent?.replace('👾', '') !== target);
  const right = invaders.find((b) => b.textContent?.replace('👾', '') === target)!;
  return { speak, target, invaders, wrong, right };
}

describe('Word Invaders gameplay', () => {
  it('starts on wave 1 with four invaders including the spoken word', async () => {
    const { invaders, right } = await startGame();
    expect(screen.getByText('Wave 1 of 12')).toBeInTheDocument();
    expect(invaders).toHaveLength(4);
    expect(right).toBeDefined();
  });

  it('a wrong hit says what that word actually is and scores nothing', async () => {
    const { wrong, speak, target } = await startGame();
    const wrongWord = wrong[0].textContent!.replace('👾', '');
    await userEvent.click(wrong[0]);
    expect(screen.getByText(`That one says "${wrongWord}". Try again! 👂`)).toBeInTheDocument();
    expect(speak).toHaveBeenCalledWith(`That says ${wrongWord}. Find ${target}.`, expect.anything());
    expect(screen.getByText('⭐ 0 pts')).toBeInTheDocument();
  });

  it('highlights the right invader after two misses', async () => {
    const { wrong, right } = await startGame();
    await userEvent.click(wrong[0]);
    expect(right).not.toHaveClass('hint');
    await userEvent.click(wrong[1]);
    expect(right).toHaveClass('hint');
  });

  it('a direct hit scores points and moves on to the next wave', async () => {
    const { right } = await startGame();
    await userEvent.click(right);
    expect(right).toHaveClass('hit');
    expect(screen.queryByText('⭐ 0 pts')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Wave 2 of 12')).toBeInTheDocument(), { timeout: 2000 });
    expect(within(screen.getByText('Wave 2 of 12').parentElement!).getByText(/pts/)).toBeInTheDocument();
  });
});

describe('Word Invaders level intro', () => {
  it('shows each new Tricky Word with its picture and tricky part, saying it only when tapped', async () => {
    const { speech, speak } = fakeSpeech();
    render(<InvadersMode speech={speech} />);
    expect(screen.getByRole('region', { name: 'Level 1 intro' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Next/ }));
    // Level 1 starts with "the": the e is the tricky part, and it says "uh".
    expect(document.querySelector('.intro-big .tricky-part')!.textContent).toBe('e');
    expect(screen.getByText('🐶')).toBeInTheDocument();
    expect(screen.getByText(/says “uh”/)).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 500));
    expect(speak).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Hear the word the' }));
    expect(speak).toHaveBeenCalledWith('the', expect.anything());
  });

  it('skipping goes straight to the game and counts as seen', async () => {
    const { speech } = fakeSpeech();
    render(<InvadersMode speech={speech} />);
    await userEvent.click(screen.getByRole('button', { name: 'Skip intro' }));
    expect(screen.getByText('Wave 1 of 12')).toBeInTheDocument();
    expect(localStorage.getItem('arcade.intro.sight-words.0')).toBe('1');
  });
});
