import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Heatmap → Drill (tag filtered)', () => {
  test('セルクリックで /drill?subject=law&tag=燃焼 に遷移し、タグ絞り込みが有効', async ({ page, request }) => {
    await login(page);

    const created = await request.post('/api/admin/questions', {
      data: {
        subjectKey: 'law',
        slug: `law-heatmap-to-drill-${Date.now()}`,
        stem: '燃焼に関するE2E',
        explanation: 'E2E',
        difficulty: 1,
        tags: ['燃焼'],
        choices: [
          { label:'A', text:'A', isCorrect:false },
          { label:'B', text:'B', isCorrect:true },
          { label:'C', text:'C', isCorrect:false },
          { label:'D', text:'D', isCorrect:false },
        ]
      }
    }).then(r=>r.json());

    const qs = await request.get('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1').then(r=>r.json());
    const q = qs.items[0];
    const sess = await request.post('/api/drill/sessions', { data: { subject:'law' } }).then(r=>r.json());
    const pick = q.choices[0];
    await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, { data: { questionId: q.id, choiceId: pick.id, latencyMs: 500 } });
    await request.post(`/api/drill/sessions/${sess.sessionId}/finish`);

    await page.goto('/analytics/heatmap');
    const cell = page.locator('[data-qa="heat-cell"][data-subject="law"][data-tag="燃焼"]').first();
    await cell.waitFor({ state:'visible' });
    await Promise.all([
      page.waitForURL(/\/drill\?subject=law&tag=%E7%87%83%E7%84%BC/),
      cell.click(),
    ]);

    await expect(page.locator('[data-page="drill"][data-subject="law"]').first()).toBeVisible();
    await expect(page.locator('[data-page="drill"][data-tag]')).toHaveAttribute('data-tag', '燃焼');

    // API shape check is optional here; navigation verified above
  });
});
