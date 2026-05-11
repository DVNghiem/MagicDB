import { test, expect } from '@playwright/test';

test.describe('QueryWorkspace (D-01, D-03)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display SQL editor', async ({ page }) => {
    const editor = page.locator('textarea[data-editor], .monaco-editor, [data-sql-editor]').first();
    await expect(editor).toBeVisible();
  });

  test('should type SQL into editor', async ({ page }) => {
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await editor.fill('SELECT * FROM sqlite_master');
    await expect(editor).toHaveValue('SELECT * FROM sqlite_master');
  });

  test('should execute SQL query', async ({ page }) => {
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await editor.fill('SELECT * FROM sqlite_master');

    const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();
    await executeBtn.click();

    const results = page.locator('.results-table, [data-results], table').first();
    await expect(results).toBeVisible();
  });

  test('should display query results', async ({ page }) => {
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await editor.fill('SELECT 1 as value');

    const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();
    await executeBtn.click();

    const results = page.locator('.results-table, [data-results], table').first();
    await expect(results).toBeVisible();
    await expect(results).toContainText('value');
    await expect(results).toContainText('1');
  });

  test('should show empty state when no query run', async ({ page }) => {
    // Ensure no results are shown on fresh load
    const results = page.locator('.results-table, [data-results], table');
    await expect(results).toHaveCount(0);

    // Editor should be empty or show placeholder
    const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
    await expect(editor).toBeVisible();
  });
});
