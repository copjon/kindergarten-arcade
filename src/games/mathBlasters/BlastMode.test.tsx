import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BlastMode } from './BlastMode';
import { fakeSpeech } from '../../test/fakeSpeech';

/** Reads the problem off the screen, e.g. "7 − 2 = ?" → 5. */
function currentAnswer(): number {
  const text = document.querySelector('.math-problem')!.textContent!;
  const [, a, op, b] = /(\d+) ([+−]) (\d+)/.exec(text)!;
  return op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);
}

async function startGame() {
  const { speech, speak } = fakeSpeech();
  render(<BlastMode speech={speech} />);
  await waitFor(() => expect(speak).toHaveBeenCalled());
  const answer = currentAnswer();
  const ships = screen.getAllByRole('button', { name: /^answer / });
  const right = screen.getByRole('button', { name: `answer ${answer}` });
  const wrong = ships.filter((b) => b !== right);
  return { speak, answer, ships, right, wrong };
}

describe('Math Blasters gameplay', () => {
  it('asks the problem out loud and offers four answers including the right one', async () => {
    const { speak, ships } = await startGame();
    expect(screen.getByText('Problem 1 of 10')).toBeInTheDocument();
    expect(ships).toHaveLength(4);
    expect(speak.mock.calls[0][0]).toMatch(/^What is \d+ (plus|subtract) \d+\?$/);
  });

  it('a wrong hit scores nothing and brings out the picture builder', async () => {
    const { wrong } = await startGame();
    expect(screen.queryByRole('group', { name: 'Build it with pictures' })).not.toBeInTheDocument();
    const n = wrong[0].textContent!.replace('🛸', '');
    await userEvent.click(wrong[0]);
    expect(screen.getByText(`Not ${n}. Build it with pictures and try again! 👀`)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Build it with pictures' })).toBeInTheDocument();
    // The builder starts empty: making the pictures is the child's job.
    expect(screen.queryAllByRole('button', { name: /tap to remove/ })).toHaveLength(0);
    expect(screen.getByText('⭐ 0 pts')).toBeInTheDocument();
  });

  it('opening the builder swaps the UFOs for answer buttons right under the pictures', async () => {
    const { answer } = await startGame();
    expect(document.querySelector('.invader-stage')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Build it/ }));
    expect(document.querySelector('.invader-stage')).not.toBeInTheDocument();
    const pad = screen.getByRole('group', { name: 'Pick the answer' });
    expect(pad.querySelectorAll('button')).toHaveLength(4);
    await userEvent.click(screen.getByRole('button', { name: `answer ${answer}` }));
    expect(screen.getByRole('button', { name: `answer ${answer}` })).toHaveClass('hit');
    await waitFor(() => expect(screen.getByText('Problem 2 of 10')).toBeInTheDocument(), { timeout: 2000 });
    // Next problem starts back with the UFOs.
    expect(document.querySelector('.invader-stage')).toBeInTheDocument();
  });

  it('highlights the right answer after two misses', async () => {
    const { wrong, answer } = await startGame();
    const wrongNames = wrong.map((b) => b.getAttribute('aria-label')!);
    const right = () => screen.getByRole('button', { name: `answer ${answer}` });
    await userEvent.click(screen.getByRole('button', { name: wrongNames[0] }));
    expect(right()).not.toHaveClass('hint');
    await userEvent.click(screen.getByRole('button', { name: wrongNames[1] }));
    expect(right()).toHaveClass('hint');
  });

  it('a direct hit scores, says the whole fact, and moves on', async () => {
    const { right, speak, answer } = await startGame();
    await userEvent.click(right);
    expect(right).toHaveClass('hit');
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(new RegExp(` is ${answer}!$`)), expect.anything());
    expect(screen.queryByText('⭐ 0 pts')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Problem 2 of 10')).toBeInTheDocument(), { timeout: 2000 });
  });

  it('switching to adding only restarts with addition problems and remembers the choice', async () => {
    await startGame();
    await userEvent.click(screen.getByRole('button', { name: /Add/ }));
    expect(screen.getByRole('button', { name: /Add/ })).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('.math-problem')!.textContent).toContain('+');
    expect(localStorage.getItem('mathBlasters.ops')).toBe('add');
  });

  it('"Up to 5" keeps every number in the problem at 5 or less, and is remembered', async () => {
    await startGame();
    await userEvent.click(screen.getByRole('button', { name: 'Up to 5' }));
    expect(localStorage.getItem('mathBlasters.max')).toBe('5');
    const nums = document.querySelector('.math-problem')!.textContent!.match(/\d+/g)!.map(Number);
    for (const n of nums) expect(n).toBeLessThanOrEqual(5);
    expect(currentAnswer()).toBeLessThanOrEqual(5);
    localStorage.removeItem('mathBlasters.max');
  });
});
