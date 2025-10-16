import { test, expect } from '@playwright/test';

test.describe('CSV Export', () => {
  test('should export summary CSV with BOM', async ({ page }) => {
    await page.goto('/history');

    // Verify CSV export bar is visible
    const csvBar = page.locator('[data-qa="csv-bar"]');
    await expect(csvBar).toBeVisible();

    // Set filters
    const from = new Date();
    from.setDate(from.getDate() - 7);
    const to = new Date();

    await page.locator('input[type="date"]').first().fill(from.toISOString().split('T')[0]);
    await page.locator('input[type="date"]').last().fill(to.toISOString().split('T')[0]);
    await page.locator('[data-qa="sel-subject"]').selectOption('all');
    await page.locator('[data-qa="sel-kind"]').selectOption('all');
    await page.locator('[data-qa="sel-detail"]').selectOption('summary');

    // Start waiting for download before clicking
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-qa="btn-download"]').click();
    const download = await downloadPromise;

    // Verify filename
    const filename = download.suggestedFilename();
    expect(filename).toMatch(/^qualia_summary_\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}\.csv$/);

    // Read CSV content
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    const csvBuffer = Buffer.concat(chunks);

    // Verify UTF-8 BOM
    expect(csvBuffer[0]).toBe(0xef);
    expect(csvBuffer[1]).toBe(0xbb);
    expect(csvBuffer[2]).toBe(0xbf);

    // Verify CSV content
    const csvContent = csvBuffer.toString('utf-8');
    expect(csvContent).toContain('attempt_id');
    expect(csvContent).toContain('user_id');
    expect(csvContent).toContain('kind');
    expect(csvContent).toContain('qualification');
  });

  test('should export answers CSV with BOM', async ({ page }) => {
    await page.goto('/history');

    // Set filters for answers detail
    const from = new Date();
    from.setDate(from.getDate() - 7);
    const to = new Date();

    await page.locator('input[type="date"]').first().fill(from.toISOString().split('T')[0]);
    await page.locator('input[type="date"]').last().fill(to.toISOString().split('T')[0]);
    await page.locator('[data-qa="sel-subject"]').selectOption('law');
    await page.locator('[data-qa="sel-kind"]').selectOption('drill');
    await page.locator('[data-qa="sel-detail"]').selectOption('answers');

    // Start waiting for download before clicking
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-qa="btn-download"]').click();
    const download = await downloadPromise;

    // Verify filename
    const filename = download.suggestedFilename();
    expect(filename).toMatch(/^qualia_answers_\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}\.csv$/);

    // Read CSV content
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    const csvBuffer = Buffer.concat(chunks);

    // Verify UTF-8 BOM
    expect(csvBuffer[0]).toBe(0xef);
    expect(csvBuffer[1]).toBe(0xbb);
    expect(csvBuffer[2]).toBe(0xbf);

    // Verify CSV content
    const csvContent = csvBuffer.toString('utf-8');
    expect(csvContent).toContain('answer_id');
    expect(csvContent).toContain('user_id');
    expect(csvContent).toContain('question_id');
    expect(csvContent).toContain('is_correct');
  });
});
