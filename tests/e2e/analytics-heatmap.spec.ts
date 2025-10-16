import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Tag heatmap', () => {
  test('誤答データでヒートマップが表示される', async ({ page, request }) => {
    await login(page);
    const qs = await request.get('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1').then(r=>r.json());
    const q = qs.items[0];
    const wrong = q.choices.find((c:any)=>!c.isCorrect) || q.choices[0];
    const sess = await request.post('/api/drill/sessions', { data: { subject:'law' } }).then(r=>r.json());
    await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
      data: { questionId: q.id, choiceId: wrong.id, latencyMs: 1000 }
    });
    await request.post(`/api/drill/sessions/${sess.sessionId}/finish`);

    const api = await request.get('/api/analytics/heatmap?top=8');
    expect(api.ok()).toBeTruthy();
    const data = await api.json();
    expect(Array.isArray(data.tags)).toBeTruthy();

    await page.goto('/analytics/heatmap');
    await expect(page.locator('[data-page="analytics-heatmap"]')).toBeVisible();
    await expect(page.locator('[data-qa="heatmap"]')).toBeVisible();
    const someCell = page.locator('[data-qa="heat-cell"][data-subject="law"]');
    await expect(someCell.first()).toBeVisible();
  });
});
