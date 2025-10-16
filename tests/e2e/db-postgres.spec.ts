import { test, expect } from '@playwright/test';

test.describe('Postgres health & seed', () => {
  test('DB ヘルスOK & /api/questions が返る', async ({ request }) => {
    const h = await request.get('/api/health/db');
    expect(h.ok()).toBeTruthy();
    const j = await h.json();
    expect(j.ok).toBeTruthy();

    const q = await request.get('/api/questions?qualification=otsu4&limit=1');
    expect(q.ok()).toBeTruthy();
    const body = await q.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);
  });
});

