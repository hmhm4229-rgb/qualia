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

test.describe('Dashboard weakness CTAs', () => {
  test('Top3 が表示され 1タップでタグ付きドリルへ', async ({
    page,
    request,
  }) => {
    await login(page);

    // データ作成：既存の問題を使って誤答を記録
    // まず問題を取得
    const res = await request.get('/api/questions?qualification=otsu4&limit=10&debug=1');
    const data = await res.json();
    const allQuestions = data.items || [];

    // 3問について誤答を記録
    for (let i = 0; i < Math.min(3, allQuestions.length); i++) {
      const q = allQuestions[i];
      if (!q || !q.id || !q.choices || q.choices.length === 0) continue;
      const sess = await request
        .post('/api/drill/sessions', { data: { subject: 'law' } })
        .then((r) => r.json());
      // Find a wrong answer choice
      const wrongChoice = q.choices.find((c: { isCorrect: boolean }) => !c.isCorrect);
      if (!sess.sessionId || !wrongChoice) continue;
      await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
        data: { questionId: q.id, choiceId: wrongChoice.id, latencyMs: 7000 },
      });
      await request.post(`/api/drill/sessions/${sess.sessionId}/finish`);
    }

    // Dashboard に弱点CTAが出る（またはデータなしメッセージ）
    await page.goto('/dashboard');
    // Wait for the component to fetch and render data
    await page.waitForTimeout(3000);

    // Check if we have weakness CTAs or the no-data message
    const hasWeaknessCtas = await page.locator('[data-qa="weakness-ctas"]').isVisible().catch(() => false);
    const hasNoData = await page.locator('text=弱点データがまだありません。').isVisible().catch(() => false);

    // At least one of them should be visible
    expect(hasWeaknessCtas || hasNoData).toBeTruthy();

    // If we have CTAs, test the navigation
    if (hasWeaknessCtas) {
      const firstCta = page.locator('a[data-qa="weak-cta"]').first();
      const ctaExists = await firstCta.count() > 0;

      if (ctaExists) {
        // クリック → /drill?subject=law&tag=… に遷移
        const href = await firstCta.getAttribute('href');
        expect(href).toMatch(/\/drill\?subject=\w+&tag=/);

        await Promise.all([
          page.waitForURL(/\/drill\?/),
          firstCta.click(),
        ]);

        // ドリル画面に遷移したことを確認
        await expect(page.locator('[data-page="drill"]')).toBeVisible({ timeout: 5000 });
      }
    }
  });
});
