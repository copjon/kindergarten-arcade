import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReadItMode } from './ReadItMode';
import { fakeSpeech } from '../../test/fakeSpeech';
import { BLEND_LEVELS } from '../../data/curriculum';
import { spokenSounds } from '../../data/decodableWords';
import { markIntroSeen } from '../../lib/levels';

function setup() {
  markIntroSeen('blend-words', 0);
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

  it('remembers the level picked, introducing it the first time', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Level 3' }));
    expect(localStorage.getItem('arcade.level.blend-words')).toBe('2');
    expect(screen.getByRole('region', { name: 'Level 3 intro' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip intro' }));
    expect(screen.getByRole('button', { name: 'Level 3' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/school Unit 5/)).toBeInTheDocument();
  });
});

describe('Blend Blaster level intro', () => {
  beforeEach(() => localStorage.clear());

  it('shows a pictured example word as its sounds, silent until tapped', async () => {
    const { speech, speak } = fakeSpeech();
    render(<ReadItMode speech={speech} />);
    const level = BLEND_LEVELS[0];
    const [example] = level.examples!;
    expect(screen.getByText(level.tip!)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Blend ${example.word}` })).toBeInTheDocument();
    const tiles = screen.getAllByRole('button', { name: /^Hear the sound for/ });
    expect(tiles.map((t) => t.textContent)).toEqual(example.word.split(''));
    await new Promise((r) => setTimeout(r, 500));
    expect(speak).not.toHaveBeenCalled();

    await userEvent.click(tiles[0]);
    expect(speak).toHaveBeenLastCalledWith(spokenSounds(example.word)[0], expect.anything());

    // Tapping the picture plays the blend: each sound, then the word.
    await userEvent.click(screen.getByRole('button', { name: `Blend ${example.word}` }));
    await waitFor(() => expect(speak).toHaveBeenLastCalledWith(`${example.word}!`, expect.anything()));
    for (const quizWord of level.items) expect(speak.mock.calls.some(([t]) => t.includes(quizWord))).toBe(false);
  });

  it('starts the game after the intro, and does not replay it next time', async () => {
    const { speech } = fakeSpeech();
    const { unmount } = render(<ReadItMode speech={speech} />);
    const next = () => screen.getByRole('button', { name: /Next|Let's play/ });
    while (!screen.queryByRole('button', { name: /Let's play/ })) await userEvent.click(next());
    await userEvent.click(next());
    expect(screen.getByText(/Word 1 of/)).toBeInTheDocument();
    unmount();

    render(<ReadItMode speech={speech} />);
    expect(screen.getByText(/Word 1 of/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Intro/ }));
    expect(screen.getByRole('region', { name: 'Level 1 intro' })).toBeInTheDocument();
  });
});
