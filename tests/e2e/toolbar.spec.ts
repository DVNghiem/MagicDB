import { test, expect } from '@playwright/test';

test.describe('Toolbar (D-01, D-03)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display toolbar with all buttons', async ({ page }) => {
    // Arrange: wait for toolbar to be visible
    const toolbar = page.locator('.toolbar');
    await expect(toolbar).toBeVisible();

    // Assert: all four buttons are visible with correct labels
    const importBtn = page.getByRole('button', { name: /import sql file/i });
    const exportBtn = page.getByRole('button', { name: /export results/i });
    const newQueryBtn = page.getByRole('button', { name: /clear editor and start new query/i });
    const executeBtn = page.getByRole('button', { name: /run query/i });

    await expect(importBtn).toBeVisible();
    await expect(exportBtn).toBeVisible();
    await expect(newQueryBtn).toBeVisible();
    await expect(executeBtn).toBeVisible();
  });

  test('should open file picker for Import', async ({ page }) => {
    // Arrange: set up dialog handler before clicking
    const dialogPromise = page.waitForEvent('dialog', { dialogType: 'open' });

    // Act: click Import button
    const importBtn = page.getByRole('button', { name: /import sql file/i });
    await importBtn.click();

    // Assert: native file dialog was opened
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('open');
    expect(dialog.message()).toContain(''); // empty message for file picker
    await dialog.dismiss();
  });

  test('should open file picker for Export', async ({ page }) => {
    // Arrange: set up dialog handler before clicking
    const dialogPromise = page.waitForEvent('dialog', { dialogType: 'open' });

    // Act: click Export button
    const exportBtn = page.getByRole('button', { name: /export results/i });
    await exportBtn.click();

    // Assert: native file dialog was opened
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('open');
    await dialog.dismiss();
  });

  test('should create new query in editor', async ({ page }) => {
    // Arrange: type some SQL first
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await editor.fill('SELECT * FROM sqlite_master');

    // Act: click New Query button
    const newQueryBtn = page.getByRole('button', { name: /clear editor and start new query/i });
    await newQueryBtn.click();

    // Assert: editor is cleared
    await expect(editor).toHaveValue('');
  });

  test('should execute query in editor', async ({ page }) => {
    // Arrange: type SQL query
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await editor.fill('SELECT 1 as value');

    // Act: click Execute button
    const executeBtn = page.getByRole('button', { name: /run query/i });
    await executeBtn.click();

    // Assert: results appear in the results area
    const results = page.locator('.results-table, [data-results], table').first();
    await expect(results).toBeVisible();
    await expect(results).toContainText('value');
    await expect(results).toContainText('1');
  });
});
