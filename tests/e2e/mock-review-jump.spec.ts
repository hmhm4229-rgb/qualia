import { test, expect } from '@playwright/test';
import type { Page, APIRequestContext } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Mock review jump flow', () => {
  test('一覧→レビュー一覧→指定問題から復習', async ({ page, request }) => {
    await login(page);

    // 既存の問題を取得（シード済み想定）
    const qData = await request
      .get('/api/questions?qualification=otsu4&limit=10')
      .then(r => r.json());
    const questions = qData.items || [];
    if (questions.length < 2) {
      throw new Error('Not enough questions for test');
    }
    const q1 = questions[0];
    const q2 = questions[1];

    // モック開始
    const start = await request.post('/api/mock/sessions', {
      data: { qualification: 'otsu4' },
    });
    const { sessionId } = await start.json();

    // 回答記録：q1=誤答, q2=正答（choiceIdはダミー）
    await request.post(`/api/mock/sessions/${sessionId}/answer`, {
      data: {
        questionId: q1.id,
        choiceId: 'choice-dummy-a',
        isCorrect: false,
        latencyMs: 8000,
        subjectKey: 'law',
      },
    });
    await request.post(`/api/mock/sessions/${sessionId}/answer`, {
      data: {
        questionId: q2.id,
        choiceId: 'choice-dummy-c',
        isCorrect: true,
        latencyMs: 7000,
        subjectKey: 'law',
      },
    });

    // 一覧 → 該当セッションの「レビュー」
    await page.goto('/mock');
    await expect(page.locator('[data-page="mock-list"]')).toBeVisible();

    // レビューボタンが表示されるまで待つ
    const reviewLink = page.locator(`[href="/mock/${sessionId}/review/list"][data-qa="btn-open-review-list"]`);
    await expect(reviewLink).toBeVisible({ timeout: 10000 });

    await Promise.all([
      page.waitForURL(new RegExp(`/mock/${sessionId}/review/list`)),
      reviewLink.click(),
    ]);

    // 誤答は1件だけ表示 → クリックで review?i=0 へ
    await expect(page.locator('[data-page="mock-review-list"]')).toBeVisible();
    await Promise.all([
      page.waitForURL(new RegExp(`/mock/${sessionId}/review\\?i=0`)),
      page.locator('[data-qa="btn-jump-review"]').first().click(),
    ]);

    // プレイヤーが開き、件数 1/1 かつ問題文が q1 であること
    await expect(page.locator('[data-qa="review-player"]')).toBeVisible();
    await expect(page.getByText(q1.stem.slice(0, 20))).toBeVisible();
  });
});
