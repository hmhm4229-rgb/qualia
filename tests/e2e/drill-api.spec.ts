import { test, expect } from '@playwright/test';

test.describe('Drill API', () => {
  test('next -> answer 正常系', async ({ request }) => {
    const res = await request.get('/api/drill/next?subject=law');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body?.item?.choices?.length).toBeGreaterThanOrEqual(4);
    const choiceId = body.item.choices[0].id as string;
    const ans = await request.post('/api/drill/answer', { data: { choiceId } });
    expect(ans.ok()).toBeTruthy();
    const ar = await ans.json();
    expect(typeof ar.correct).toBe('boolean');
  });
});
