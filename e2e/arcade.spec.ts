import { expect, test, type Locator, type Page } from '@playwright/test';

// Fail any test whose page throws an uncaught error.
let pageErrors: Error[] = [];
test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err));
});
test.afterEach(() => {
  expect(pageErrors, 'uncaught errors in the page').toEqual([]);
});

async function openGame(page: Page, title: string, { keepIntro = false } = {}) {
  await page.goto('./');
  await page.getByText(title, { exact: true }).click();
  await expect(page.getByRole('heading', { level: 2 })).toContainText(title);
  // A level's first visit opens with its intro; most tests go straight to the game.
  if (!keepIntro) await skipIntroIfShown(page);
}

async function skipIntroIfShown(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip intro' });
  if (await skip.isVisible()) await skip.click();
}

/**
 * The target is only spoken aloud, so tests find it by elimination: tap each
 * option until one registers as a hit. Invaders never stop moving, so clicks
 * skip Playwright's "wait until stable" check.
 */
async function hitByElimination(options: Locator, hitSelector: string): Promise<number> {
  const count = await options.count();
  for (let i = 0; i < count; i++) {
    await options.nth(i).click({ force: true });
    if (await options.page().locator(hitSelector).count()) return i;
    await options.page().waitForTimeout(500);
  }
  throw new Error('No option registered as the correct answer');
}

test('serves the build that was just deployed', async ({ page }) => {
  const expected = process.env.EXPECTED_SHA;
  test.skip(!expected, 'EXPECTED_SHA not set (local run)');
  await page.goto('./');
  await expect(page.locator('meta[name="build-sha"]')).toHaveAttribute('content', expected!);
});

test('home screen lists the games and the parent dashboard', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Kindergarten Arcade');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Kindergarten\s*Arcade/i);
  await expect(page.getByText('Word Invaders', { exact: true })).toBeVisible();
  await expect(page.getByText('Blend Blaster', { exact: true })).toBeVisible();
  await expect(page.getByText('Alpha Blast', { exact: true })).toBeVisible();
  await expect(page.getByText('Math Blasters', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /For Parents/ })).toBeVisible();
});

test.describe('Word Invaders', () => {
  test('blasting the spoken word scores and advances the wave', async ({ page }) => {
    await openGame(page, 'Word Invaders');
    await expect(page.getByText('Wave 1 of 12')).toBeVisible();

    const invaders = page.locator('.invader');
    await expect(invaders).toHaveCount(4);

    const misses = await hitByElimination(invaders, '.invader.hit');
    if (misses > 0) await expect(page.locator('.bubble')).not.toHaveText('Blast the word you hear! 👂');
    await expect(page.locator('.quiz-score')).not.toHaveText('⭐ 0 pts');
    await expect(page.getByText('Wave 2 of 12')).toBeVisible({ timeout: 10_000 });
  });

  test('Learn Words shows the word in a highlighted sentence', async ({ page }) => {
    await openGame(page, 'Word Invaders');
    await page.getByRole('button', { name: /Learn Words/ }).click();
    await page.getByRole('button', { name: 'Word the', exact: true }).click();
    await expect(page.locator('.learn-word')).toHaveText('the');
    // The school marks only the tricky part of a Tricky Word: in "the", the e.
    await expect(page.locator('.learn-word .tricky-part')).toHaveText('e');
    await expect(page.locator('.learn-sentence mark')).toHaveText('the');
    await expect(page.getByRole('button', { name: /Spell it/ })).toBeVisible();
  });
});

test.describe('Alpha Blast', () => {
  test('a correct match scores and moves to the next letter', async ({ page }) => {
    await openGame(page, 'Alpha Blast');
    // Level 1 is school Unit 3: m a t d o c g i.
    await expect(page.getByText('Letter 1 of 8')).toBeVisible();
    await expect(page.getByText(/m a t d o c g i/)).toBeVisible();

    const options = page.locator('.opt');
    await expect(options).toHaveCount(4);
    await hitByElimination(options, '.opt.right');

    await expect(page.locator('.quiz-score')).not.toHaveText('⭐ 0 pts');
    await expect(page.getByText('Letter 2 of 8')).toBeVisible({ timeout: 15_000 });
  });

  test('picking a later level is remembered', async ({ page }) => {
    await openGame(page, 'Alpha Blast');
    await page.getByRole('button', { name: 'Level 4' }).click();
    await skipIntroIfShown(page);
    await expect(page.getByText(/ch sh th q ng/)).toBeVisible();
    await expect(page.getByText('Letter 1 of 10')).toBeVisible();
    await page.reload();
    await page.getByText('Alpha Blast', { exact: true }).click();
    await expect(page.getByRole('button', { name: 'Level 4' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('Explore Letters lets you browse the alphabet', async ({ page }) => {
    await openGame(page, 'Alpha Blast');
    await page.getByRole('button', { name: /Explore Letters/ }).click();
    await page.getByRole('button', { name: 'Letter m', exact: true }).click();
    await expect(page.locator('.spotlight-letter')).toHaveText('Mm');
    await expect(page.locator('.spotlight-hint')).toHaveCount(0);

    await page.getByRole('button', { name: 'Letter x', exact: true }).click();
    await expect(page.locator('.spotlight-word')).toHaveText(/fox|box|six/);
    await expect(page.locator('.spotlight-hint')).toHaveText('X is at the end!');

    await page.getByRole('button', { name: 'Sound sh', exact: true }).click();
    await expect(page.locator('.spotlight-letter')).toHaveText('sh');
  });
});

test.describe('Blend Blaster', () => {
  test('a new level opens with a picture intro of blending, then the game', async ({ page }) => {
    await openGame(page, 'Blend Blaster', { keepIntro: true });
    await expect(page.getByRole('region', { name: 'Level 1 intro' })).toBeVisible();
    await expect(page.getByText('Say each sound, then blend!')).toBeVisible();
    await expect(page.locator('.sound-tile')).toHaveText(['d', 'i', 'g']);
    await expect(page.getByRole('button', { name: 'Blend dig' }).locator('svg[aria-label="shovel"]')).toBeVisible();
    while (!(await page.getByRole('button', { name: /Let's play/ }).isVisible())) {
      await page.getByRole('button', { name: /Next/ }).click();
    }
    await page.getByRole('button', { name: /Let's play/ }).click();
    await expect(page.getByText('Word 1 of 5')).toBeVisible();

    // Seen once, it doesn't come back on its own, but the Intro button replays it.
    await page.reload();
    await page.getByText('Blend Blaster', { exact: true }).click();
    await expect(page.getByText('Word 1 of 5')).toBeVisible();
    await page.getByRole('button', { name: /Intro/ }).click();
    await expect(page.getByRole('region', { name: 'Level 1 intro' })).toBeVisible();
  });

  test('reading the word and blasting its picture scores and moves on', async ({ page }) => {
    await openGame(page, 'Blend Blaster');
    await expect(page.getByText('Word 1 of 5')).toBeVisible();
    const word = (await page.locator('.blend-word').textContent())!;
    await page.getByRole('button', { name: `picture ${word}`, exact: true }).click();
    await expect(page.locator('.opt.right')).toHaveCount(1);
    await expect(page.locator('.quiz-score')).not.toHaveText('⭐ 0 pts');
    await expect(page.getByText('Word 2 of 5')).toBeVisible({ timeout: 15_000 });
  });

  test('Sound It Out hides the picture until the word is blended', async ({ page }) => {
    await openGame(page, 'Blend Blaster');
    await page.getByRole('button', { name: /Sound It Out/ }).click();
    await expect(page.locator('.blend-picture')).toHaveText('❔');
    await page.locator('.sound-tile').first().click();
    await expect(page.locator('.sound-tile.lit')).toHaveCount(1);
    await page.getByRole('button', { name: /Blend it/ }).click();
    await expect(page.locator('.blend-picture')).not.toHaveText('❔', { timeout: 15_000 });
  });
});

test.describe('Math Blasters', () => {
  test('blasting the right answer scores and moves to the next problem', async ({ page }) => {
    await openGame(page, 'Math Blasters');
    await expect(page.getByText('Problem 1 of 10')).toBeVisible();

    const text = (await page.locator('.math-problem').textContent())!;
    const [, a, op, b] = /(\d+) ([+−]) (\d+)/.exec(text)!;
    const answer = op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);

    await page.getByRole('button', { name: `answer ${answer}`, exact: true }).click({ force: true });
    await expect(page.locator('.invader.hit')).toHaveCount(1);
    await expect(page.locator('.quiz-score')).not.toHaveText('⭐ 0 pts');
    await expect(page.getByText('Problem 2 of 10')).toBeVisible({ timeout: 10_000 });
  });

  test('Count It: build it with pictures and answer it yourself', async ({ page }) => {
    await openGame(page, 'Math Blasters');
    await page.getByRole('button', { name: /Count It/ }).click();
    await page.getByRole('button', { name: /Subtract/, exact: false }).first().click();
    await page.getByRole('button', { name: 'First number up' }).click();
    await page.getByRole('button', { name: 'First number up' }).click();
    // 5 subtract 2: the builder starts empty, so the child makes 5 and crosses out 2.
    await expect(page.getByText('Make 5, then subtract 2')).toBeVisible();
    await expect(page.locator('.counter')).toHaveCount(0);
    for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Add a picture' }).click();
    await page.getByRole('button', { name: 'Subtract a picture' }).click();
    await page.getByRole('button', { name: 'Subtract a picture' }).click();
    await expect(page.locator('.counter')).toHaveCount(5);
    await expect(page.locator('.counter.gone')).toHaveCount(2);
    await expect(page.locator('.count-answer')).toHaveText('?');
    await page.getByRole('button', { name: 'answer 3', exact: true }).click();
    await expect(page.locator('.count-answer')).toHaveText('3');
  });
});

test('parent dashboard shows saved practice history per game', async ({ page }) => {
  await page.addInitScript(() => {
    const entry = (gameId: string, gameTitle: string, missed: string[]) => ({
      id: `${gameId}-seed`,
      gameId,
      gameTitle,
      timestamp: Date.now(),
      score: 100,
      maxScore: 200,
      total: 10,
      gotFirstTry: 8,
      avgTimeMs: 3000,
      missedLetters: missed,
      slowLetters: [],
    });
    localStorage.setItem(
      'phonics.history.v1',
      JSON.stringify([
        entry('sight-words', 'Word Invaders', ['the']),
        entry('letter-sounds', 'Alpha Blast', ['q']),
        entry('math-blasters', 'Math Blasters', ['7-2']),
        entry('blend-words', 'Blend Blaster', ['ship']),
      ]),
    );
  });
  await page.goto('./');
  await page.getByRole('button', { name: /For Parents/ }).click();
  await expect(page.getByRole('heading', { name: 'Tricky Words to work on' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Letter sounds to work on' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Words to sound out' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Math facts to work on' })).toBeVisible();
  await expect(page.getByText('7 − 2 = 5')).toBeVisible();
  await expect(page.locator('.history-row')).toHaveCount(4);
});
