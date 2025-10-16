import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('CSV export', () => {
  test('question granularity returns rows with required headers', async ({ page, request }) => {
    await login(page);

    const mk = await request.post('/api/drill/sessions', { data: { subject: 'law' } }).then(r=>r.json());
    const q = await request.get('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1').then(r=>r.json());
    const pick = q.items[0].choices[0];
    await request.post(`/api/drill/sessions/${mk.sessionId}/answer`, { data: { questionId: q.items[0].id, choiceId: pick.id, latencyMs: 900 } });
    await request.post(`/api/drill/sessions/${mk.sessionId}/finish`);

    const res = await request.get('/api/attempts/export.csv?granularity=question&utf8bom=1&includeChoices=1');
    expect(res.ok()).toBeTruthy();
    const text = await res.text();
    expect(text).toContain('question_id');
    expect(text).toContain('attempt_id');
    const lines = text.trim().split(/\r?\n/);
    expect(lines.length).toBeGreaterThan(1);
  });

  test('attempt granularity keeps legacy header', async ({ request, page }) => {
    await login(page);
    const res = await request.get('/api/attempts/export.csv?granularity=attempt');
    expect(res.ok()).toBeTruthy();
    const txt = await res.text();
    expect(txt.startsWith('"attempt_id","kind","started_at","ended_at","qualification"')).toBeTruthy();
  });
});

