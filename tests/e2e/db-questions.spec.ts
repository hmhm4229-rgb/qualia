import { test, expect } from '@playwright/test';

test.describe('DB-backed questions API', () => {
  test('law から1件以上返る（choices 付き）', async ({ request }) => {
    const res = await request.get('/api/questions?qualification=otsu4&subject=law&limit=2');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.questions)).toBe(true);
    expect(body.questions.length).toBeGreaterThan(0);
    const q = body.questions[0];
    expect(Array.isArray(q.choices)).toBe(true);
    expect(q.choices.length).toBeGreaterThanOrEqual(4);
  });
});
