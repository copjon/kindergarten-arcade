import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReadItMode } from './ReadItMode';
import { fakeSpeech } from '../../test/fakeSpeech';
import { BLEND_LEVELS } from '../../data/curriculum';
import { spokenSounds } from '../../data/decodableWords';

function setup() {
  const { speech, speak } = fakeSpeech();
  render(<ReadItMode speech={speech} />);
  const target = document.querySelector('.blend-word')!.textContent!;
  const pictures = screen.getAllByRole('button', { name: /^picture / });
  const right = pictures.find((b) => b.getAttribute('aria-label') === `picture ${target}`)!;
  const wrong = pictures.filter((b) => b !== right);
  return { speak, target, pictures, right, wrong };
}

const spokeWord = (speak: ReturnType<typeof fakeSpeech>['speak'], word: string) =>
  speak.mock.calls.some(([text]) => new RegExp(`\\b${word}\\b`).test(text));

describe('Blend Blaster gameplay', () => {
  beforeEach(() => localStorage.clear());

  it('starts on Level 1 (school Unit 3) with a written word and four pictures', () => {
    const { target, pictures, right } = setup();
    expect(screen.getByText(`Word 1 of ${BLEND_LEVELS[0].items.length}`)).toBeInTheDocument();
    expect(BLEND_LEVELS[0].items).toContain(target);
    expect(pictures).toHaveLength(4);
    expect(right).toBeDefined();
  });

  it('never says the word before the child picks its picture', async () => {
    const { speak, target } = setup();
    await waitFor(() => expect(speak).toHaveBeenCalled());
    expect(spokeWord(speak, target)).toBe(false);
  });

  it('"Sound it out" says the sounds one at a time but not the blended word', async () => {
    const { speak, target } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Sound it out/ }));
    expect(speak).toHaveBeenLastCalledWith(spokenSounds(target).join('... '), expect.anything());
    expect(spokeWord(speak, target)).toBe(false);
  });

  it('a wrong picture says what it is and scores nothing', async () => {
    const { speak, wrong } = setup();
    const word = wrong[0].getAttribute('aria-label')!.replace('picture ', '');
    await userEvent.click(wrong[0]);
    expect(screen.getByText(`That's ${word}. Sound it out again! 🐢`)).toBeInTheDocument();
    expect(speak).toHaveBeenLastCalledWith(`That's ${word}. Try again!`, expect.anything());
    expect(screen.getByText('⭐ 0 pts')).toBeInTheDocument();
  });

  it('the right picture scores, models the blend, and moves on', async () => {
    const { speak, target, right } = setup();
    await userEvent.click(right);
    expect(speak).toHaveBeenCalledWith(`${spokenSounds(target).join(', ')}... ${target}!`, expect.anything());
    expect(screen.queryByText('⭐ 0 pts')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByText(/Word 2 of/)).toBeInTheDocument(), { timeout: 2000 });
  });

  it('remembers the level picked', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Level 3' }));
    expect(screen.getByRole('button', { name: 'Level 3' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/school Unit 5/)).toBeInTheDocument();
    expect(localStorage.getItem('arcade.level.blend-words')).toBe('2');
  });
});
