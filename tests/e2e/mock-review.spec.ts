import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Mock review mode', () => {
  test('誤答のみが /mock/:id/review に並び、前後移動できる', async ({
    page,
    request,
  }) => {
    await login(page);

    // 既存の問題を取得（シード済み想定）
    const qData = await request
      .get('/api/questions?qualification=otsu4&limit=10')
      .then((r) => r.json());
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

    // API で誤答が1件だけ返る
    const api = await request
      .get(`/api/mock/sessions/${sessionId}/review/items`)
      .then((r) => r.json());
    expect(api.items.length).toBe(1);
    expect(api.items[0].id).toBe(q1.id);

    // ページで表示され、前/次ボタンの状態も正しい
    await page.goto(`/mock/${sessionId}/review`);
    await expect(page.locator('[data-page="mock-review"]')).toBeVisible();
    await expect(page.getByText('見直しモード')).toBeVisible();
    await expect(page.getByText(q1.stem.slice(0, 20))).toBeVisible();
    await expect(page.locator('[data-qa="btn-prev"]')).toBeDisabled();
    await expect(page.locator('[data-qa="btn-next"]')).toHaveText('完了');

    // 解説トグルが効く
    await page.locator('[data-qa="toggle-expl"]').click();
    await expect(page.locator('.rounded.bg-gray-50')).toBeVisible();
  });
});
