import { test, expect } from '@playwright/test';

// helper: 正誤を指定して回答する
async function answerWith(request: any, subject: string, wantCorrect: boolean, n: number) {
  // セッション開始
  const s = await request.post('/api/drill/sessions', { data: { subject } });
  expect(s.ok()).toBeTruthy();
  const { sessionId } = await s.json();

  // デバッグ用に questions API から選択肢を取得（isCorrect を含める）
  const qs = await request.get(`/api/questions?qualification=otsu4&subject=${subject}&limit=${n}&debug=1`);
  expect(qs.ok()).toBeTruthy();
  const body = await qs.json();
  const items = body.items || [];

  for (const it of items) {
    // 望む正誤の choice を選ぶ
    const pick = wantCorrect
      ? it.choices.find((c:any) => c.isCorrect)
      : it.choices.find((c:any) => !c.isCorrect);
    expect(pick).toBeTruthy();
    const ans = await request.post(`/api/drill/sessions/${sessionId}/answer`, {
      data: { questionId: it.id, choiceId: pick.id, latencyMs: 100 },
    });
    expect(ans.ok()).toBeTruthy();
  }

  await request.post(`/api/drill/sessions/${sessionId}/finish`);
}

test.describe('Weakness from recent drill answers', () => {
  test('physchem を連続で間違え、law を当てる → physchem が最弱', async ({ request }) => {
    // 物理化学を 2 問ミス
    await answerWith(request, 'physchem', false, 2);
    // 法令を 2 問正解
    await answerWith(request, 'law', true, 2);

    const r = await request.get('/api/weakness');
    expect(r.ok()).toBeTruthy();
    const data = await r.json();
    expect(Array.isArray(data.top)).toBe(true);
    expect(data.top.length).toBeGreaterThan(0);
    const first = data.top[0]?.subject;
    expect(first).toBe('physchem'); // 最弱
  });
});
