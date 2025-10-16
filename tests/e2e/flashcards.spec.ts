import { test, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

type FlashcardDueResponse = {
  items: {
    questionId: string;
    stem?: string | null;
  }[];
  dueCount: number;
};

async function seedDueCards(request: APIRequestContext, count: number) {
  const seedRes = await request.post('/api/admin/drill-answers/seed', {
    data: {
      subjectKey: 'law',
      tag: `flashcards-e2e-${Date.now()}`,
      isCorrect: false,
      daysAgo: 0,
      count,
    },
  });
  if (!seedRes.ok()) {
    throw new Error(`failed to seed drill answers: ${seedRes.status()} ${await seedRes.text()}`);
  }

  const dueRes = await request.get(`/api/flashcards/due?limit=${Math.max(10, count)}`);
  if (!dueRes.ok()) {
    throw new Error(`failed to fetch due cards: ${dueRes.status()} ${await dueRes.text()}`);
  }

  return (await dueRes.json()) as FlashcardDueResponse;
}

test.describe('Flashcards', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('初期表示で期日件数が表示される', async ({ page, request }) => {
    const due = await seedDueCards(request, 2);

    await page.goto('/flashcards');
    await expect(page.locator('[data-page="flashcards"]')).toBeVisible();
    await page.waitForFunction(
      (expected) => Number(document.querySelector('[data-qa="due-count"]')?.textContent || '0') >= expected,
      Math.max(1, due.items.length),
    );

    const count = Number(await page.locator('[data-qa="due-count"]').innerText());
    expect(count).toBeGreaterThanOrEqual(Math.max(1, due.items.length));
  });

  test('答えを見るボタンで解答エリアが表示される', async ({ page, request }) => {
    await seedDueCards(request, 1);

    await page.goto('/flashcards');
    await page.waitForFunction(
      () => Number(document.querySelector('[data-qa="due-count"]')?.textContent || '0') > 0,
    );

    await expect(page.locator('[data-qa="answer-area"]')).toHaveCount(0);
    await page.locator('[data-qa="btn-reveal"]').click();
    await expect(page.locator('[data-qa="answer-area"]')).toBeVisible();
  });

  test('覚えた/忘れたでカードが進み完了状態になる', async ({ page, request }) => {
    const due = await seedDueCards(request, 3);

    await page.goto('/flashcards');
    await page.waitForFunction(
      (expected) => Number(document.querySelector('[data-qa="due-count"]')?.textContent || '0') >= expected,
      Math.max(1, due.items.length),
    );

    let previous = Number(await page.locator('[data-qa="due-count"]').innerText());

    for (let i = 0; i < due.items.length; i += 1) {
      await expect(page.locator('[data-qa="card-question"]')).not.toHaveText('');
      await page.locator('[data-qa="btn-reveal"]').click();
      if (i % 2 === 0) {
        await page.locator('[data-qa="btn-correct"]').click();
      } else {
        await page.locator('[data-qa="btn-wrong"]').click();
      }

      await page.waitForFunction(
        (prev) => Number(document.querySelector('[data-qa="due-count"]')?.textContent || '0') < prev,
        previous,
      );
      previous = Number(await page.locator('[data-qa="due-count"]').innerText());
    }

    await expect(page.locator('[data-qa="done"]')).toBeVisible();
  });
});
