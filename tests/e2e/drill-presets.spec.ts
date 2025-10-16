import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Drill Presets', () => {
  test('プリセットを保存→適用→削除できる', async ({ page }) => {
    await login(page);

    // /drill に移動
    await page.goto('/drill?subject=law&wrongFirst=1');

    // プリセット名を入力して保存
    const presetName = `test-preset-${Date.now()}`;
    await page.locator('[data-qa="preset-name-input"]').fill(presetName);
    await page.locator('[data-qa="btn-save-preset"]').click();

    // 保存されたプリセットが表示されるのを待つ
    await page.waitForTimeout(500);
    const presetButton = page.locator(`[data-qa="preset-${presetName}"]`);
    await expect(presetButton).toBeVisible();

    // 別のURLに移動してから、プリセットを適用
    await page.goto('/drill?subject=physchem');
    await page.locator(`[data-qa="preset-${presetName}"]`).click();

    // URLが変わることを確認
    await expect(page).toHaveURL(/subject=law/);
    await expect(page).toHaveURL(/wrongFirst=1/);

    // プリセットを削除
    await page.locator(`[data-qa="preset-delete-${presetName}"]`).click();
    await page.waitForTimeout(500);

    // 削除されたことを確認
    await expect(presetButton).not.toBeVisible();
  });

  test('最大5件で古いものが自動削除される', async ({ page }) => {
    await login(page);
    await page.goto('/drill?subject=law');

    const timestamp = Date.now();
    const names: string[] = [];

    // 6件保存
    for (let i = 0; i < 6; i++) {
      const name = `preset-${timestamp}-${i}`;
      names.push(name);
      await page.locator('[data-qa="preset-name-input"]').fill(name);
      await page.locator('[data-qa="btn-save-preset"]').click();
      await page.waitForTimeout(300);
    }

    // 最初の1件(oldest)が削除され、残り5件が表示される
    await page.waitForTimeout(500);
    const first = page.locator(`[data-qa="preset-${names[0]}"]`);
    await expect(first).not.toBeVisible();

    // 残りの5件は表示される
    for (let i = 1; i < 6; i++) {
      const btn = page.locator(`[data-qa="preset-${names[i]}"]`);
      await expect(btn).toBeVisible();
    }

    // クリーンアップ: 残りを削除
    for (let i = 1; i < 6; i++) {
      const delBtn = page.locator(`[data-qa="preset-delete-${names[i]}"]`);
      if (await delBtn.isVisible()) {
        await delBtn.click();
        await page.waitForTimeout(200);
      }
    }
  });

  test('同じ名前のプリセットは保存できない', async ({ page }) => {
    await login(page);
    await page.goto('/drill?subject=law');

    const name = `dup-preset-${Date.now()}`;

    // 1回目は成功
    await page.locator('[data-qa="preset-name-input"]').fill(name);
    await page.locator('[data-qa="btn-save-preset"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator(`[data-qa="preset-${name}"]`)).toBeVisible();

    // 2回目は失敗（エラーハンドリングはUIに依存するが、少なくとも2つ目は作られない）
    await page.locator('[data-qa="preset-name-input"]').fill(name);
    await page.locator('[data-qa="btn-save-preset"]').click();
    await page.waitForTimeout(500);

    // プリセットが1つだけであることを確認
    const count = await page.locator(`[data-qa="preset-${name}"]`).count();
    expect(count).toBe(1);

    // クリーンアップ
    await page.locator(`[data-qa="preset-delete-${name}"]`).click();
  });
});
