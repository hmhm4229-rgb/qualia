import { test, expect } from '@playwright/test';

test.describe('Drill Filters', () => {
  test('フィルタバーが表示される', async ({ page }) => {
    await page.goto('/drill');
    const filters = page.locator('[data-qa="drill-filters"]');
    await expect(filters).toBeVisible();
  });

  test('科目を選択してフィルタを適用できる', async ({ page }) => {
    await page.goto('/drill');

    // 科目を変更（ラベルの後にある最初のselect）
    const filters = page.locator('[data-qa="drill-filters"]');
    const subjectSelect = filters.locator('select').first();
    await subjectSelect.selectOption('physchem');

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLが変更されることを確認
    await expect(page).toHaveURL(/subject=physchem/);

    // ページ属性が更新されることを確認
    const main = page.locator('[data-page="drill"]');
    await expect(main).toHaveAttribute('data-subject', 'physchem');
  });

  test('除外タグを入力してフィルタを適用できる', async ({ page }) => {
    await page.goto('/drill');

    // 除外タグを入力
    await page.fill('input[placeholder*="引火点"]', '引火点,危険等級');

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLに除外タグが含まれることを確認
    await expect(page).toHaveURL(/excludeTags/);
  });

  test('誤答のみチェックボックスを切り替えできる', async ({ page }) => {
    await page.goto('/drill');

    // 誤答のみをチェック
    const wrongOnlyCheckbox = page.locator('input[type="checkbox"]:near(:text("誤答のみ"))').first();
    await wrongOnlyCheckbox.check();

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLにwrongOnly=1が含まれることを確認
    await expect(page).toHaveURL(/wrongOnly=1/);
  });

  test('誤答優先チェックボックスを切り替えできる', async ({ page }) => {
    await page.goto('/drill');

    // 誤答優先をチェック
    const preferWrongCheckbox = page.locator('input[type="checkbox"]:near(:text("誤答優先"))').first();
    await preferWrongCheckbox.check();

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLにpreferWrong=1が含まれることを確認
    await expect(page).toHaveURL(/preferWrong=1/);
  });

  test('期間フィルタを設定できる', async ({ page }) => {
    await page.goto('/drill');

    // 期間を選択（フィルタバー内の2番目のselect）
    const filters = page.locator('[data-qa="drill-filters"]');
    const periodSelect = filters.locator('select').nth(1);
    await periodSelect.selectOption('7');

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLにperiodDays=7が含まれることを確認
    await expect(page).toHaveURL(/periodDays=7/);
  });

  test('複数のフィルタを同時に適用できる', async ({ page }) => {
    await page.goto('/drill');

    // 複数のフィルタを設定
    const filters = page.locator('[data-qa="drill-filters"]');
    const subjectSelect = filters.locator('select').first();
    await subjectSelect.selectOption('property_fire');
    await page.fill('input[placeholder*="引火点"]', '引火点');
    const wrongOnlyCheckbox = page.locator('input[type="checkbox"]:near(:text("誤答のみ"))').first();
    await wrongOnlyCheckbox.check();
    const periodSelect = filters.locator('select').nth(1);
    await periodSelect.selectOption('14');

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // すべてのフィルタがURLに含まれることを確認
    await expect(page).toHaveURL(/subject=property_fire/);
    await expect(page).toHaveURL(/excludeTags/);
    await expect(page).toHaveURL(/wrongOnly=1/);
    await expect(page).toHaveURL(/periodDays=14/);
  });
});
