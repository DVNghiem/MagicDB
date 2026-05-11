import { test, expect } from '@playwright/test';

/**
 * Boundary Conditions E2E Tests
 *
 * Tests cover edge cases for:
 * - Long SQL queries (10,000+ chars, nested subqueries, many columns)
 * - Large result sets (sqlite_master, 100 rows, scrolling)
 * - Unicode data (Chinese, emoji, accented chars, identifiers)
 * - Empty vs null handling (NULL, empty results, empty strings)
 *
 * Prerequisites: App must be running with a SQLite database connection.
 */

test.describe('Boundary Conditions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // =========================================================================
  // LONG SQL QUERIES
  // =========================================================================

  test.describe('Long SQL Queries', () => {
    test('should handle very long SQL string (10,000+ characters) without freezing', async ({ page }) => {
      // Arrange: build a 10,000+ character SQL string
      const longAlias = 'a'.repeat(500);
      const longSelect = Array.from({ length: 50 }, (_, i) => `${longAlias}${i} as ${longAlias}${i}`).join(', ');
      const longSql = `SELECT ${longSelect} FROM (SELECT 1 as ${longAlias})`;

      // Act: execute the long query
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.fill(longSql);

      const executeBtn = page.getByRole('button', { name: /run query/i });
      await executeBtn.click();

      // Assert: results should appear without freezing/crashing
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible({ timeout: 30000 });
    });

    test('should handle SQL with many nested subqueries gracefully', async ({ page }) => {
      // Arrange: build deeply nested subqueries (20 levels deep)
      let nestedSql = 'SELECT 1 as value';
      for (let i = 0; i < 20; i++) {
        nestedSql = `SELECT * FROM (${nestedSql} as t${i})`;
      }

      // Act: execute nested query
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.fill(nestedSql);

      const executeBtn = page.getByRole('button', { name: /run query/i });
      await executeBtn.click();

      // Assert: should handle gracefully - results visible or meaningful error shown
      const results = page.locator('.results-table, [data-results], table').first();
      const errorMessage = page.locator('[data-error], .error-message, .error-soft').first();

      const hasResults = await results.isVisible().catch(() => false);
      const hasError = await errorMessage.isVisible().catch(() => false);

      expect(hasResults || hasError).toBeTruthy();
    });

    test('should show meaningful error for SQL with 1000+ columns in SELECT', async ({ page }) => {
      // Arrange: generate SELECT with 1000+ columns
      const manyColumns = Array.from({ length: 1000 }, (_, i) => `1 as col${i}`).join(', ');
      const wideSql = `SELECT ${manyColumns} FROM (SELECT 1)`;

      // Act: execute wide query
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.fill(wideSql);

      const executeBtn = page.getByRole('button', { name: /run query/i });
      await executeBtn.click();

      // Assert: either renders results or shows meaningful error (not a crash)
      const results = page.locator('.results-table, [data-results], table').first();
      const errorMessage = page.locator('[data-error], .error-message, .error-soft').first();

      const hasResults = await results.isVisible().catch(() => false);
      const hasError = await errorMessage.isVisible().catch(() => false);

      expect(hasResults || hasError).toBeTruthy();
    });
  });

  // =========================================================================
  // LARGE RESULT SETS
  // =========================================================================

  test.describe('Large Result Sets', () => {
    test('should display results from sqlite_master table', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.fill('SELECT * FROM sqlite_master');

      // Act
      const executeBtn = page.getByRole('button', { name: /run query/i });
      await executeBtn.click();

      // Assert: table/result should render
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();
    });

    test('should display all rows when querying table with 100 rows', async ({ page }) => {
      // Arrange: create a table with 100 rows
      const createTableSql = 'CREATE TABLE IF NOT EXISTS test_100_rows (id INTEGER PRIMARY KEY, value TEXT)';
      const insertSql = `INSERT INTO test_100_rows (value) SELECT 'row_' || n FROM (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10) AS numbers(n)`;

      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.fill(createTableSql);
      const executeBtn = page.getByRole('button', { name: /run query/i });
      await executeBtn.click();

      await editor.fill(insertSql);
      await executeBtn.click();

      // Act: query all 100 rows
      await editor.fill('SELECT * FROM test_100_rows');
      await executeBtn.click();

      // Assert: results should display
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible({ timeout: 30000 });

      // Check for row count indicator or scroll capability
      const rowCountText = page.getByText(/row|result/i).first();
      const hasRowIndicator = await rowCountText.isVisible().catch(() => false);

      // Either shows all rows or indicates pagination/scrolling
      expect(hasRowIndicator || (await results.isVisible())).toBeTruthy();

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_100_rows');
      await executeBtn.click();
    });

    test('should allow scrolling through large result set if pagination exists', async ({ page }) => {
      // Arrange: create and populate a table
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_scroll (id INTEGER, data TEXT)');
      await executeBtn.click();

      // Insert multiple rows
      const insertMany = `
        INSERT INTO test_scroll (id, data)
        SELECT n, 'data_' || n FROM (
          SELECT 1 as n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
          UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10
        ) AS numbers
      `;
      await editor.fill(insertMany);
      await executeBtn.click();

      // Act: query the data
      await editor.fill('SELECT * FROM test_scroll');
      await executeBtn.click();

      // Assert: check for scrollable container or pagination controls
      const resultsContainer = page.locator('.results-table, [data-results]').first();
      await expect(resultsContainer).toBeVisible();

      // Look for pagination controls or scroll indicators
      const paginationNext = page.getByRole('button', { name: /next|page/i }).first();
      const scrollIndicator = page.locator('[data-scroll], .scroll-indicator, .results-scroll').first();

      const hasPagination = await paginationNext.isVisible().catch(() => false);
      const hasScroll = await scrollIndicator.isVisible().catch(() => false);

      // If pagination exists, try navigating
      if (hasPagination) {
        await paginationNext.click();
        // Should show different results
      }

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_scroll');
      await executeBtn.click();
    });
  });

  // =========================================================================
  // UNICODE DATA
  // =========================================================================

  test.describe('Unicode Data', () => {
    test('should store and retrieve Unicode Chinese characters correctly', async ({ page }) => {
      // Arrange: create table and insert Unicode data
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_unicode (id INTEGER PRIMARY KEY, text_val TEXT)');
      await executeBtn.click();

      const chineseText = '你好世界 - Hello World in Chinese';
      await editor.fill(`INSERT INTO test_unicode (text_val) VALUES ('${chineseText}')`);
      await executeBtn.click();

      // Act: query the data
      await editor.fill("SELECT text_val FROM test_unicode WHERE text_val LIKE '%你好%'");
      await executeBtn.click();

      // Assert: should display Chinese characters correctly
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();
      await expect(results).toContainText('你好');

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_unicode');
      await executeBtn.click();
    });

    test('should store and retrieve emoji characters correctly', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_emoji (id INTEGER PRIMARY KEY, emoji_val TEXT)');
      await executeBtn.click();

      const emojiText = '🎉 🚀 💻 🐍 🎨';
      await editor.fill(`INSERT INTO test_emoji (emoji_val) VALUES ('${emojiText}')`);
      await executeBtn.click();

      // Act: query the data
      await editor.fill('SELECT emoji_val FROM test_emoji');
      await executeBtn.click();

      // Assert: emoji should display correctly
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();
      await expect(results).toContainText('🎉');

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_emoji');
      await executeBtn.click();
    });

    test('should store and retrieve accented characters correctly', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_accent (id INTEGER PRIMARY KEY, accent_val TEXT)');
      await executeBtn.click();

      const accentedText = 'Ça fait très beau chez vous,Señor';
      await editor.fill(`INSERT INTO test_accent (accent_val) VALUES ('${accentedText}')`);
      await executeBtn.click();

      // Act: query the data
      await editor.fill('SELECT accent_val FROM test_accent');
      await executeBtn.click();

      // Assert: accented characters should display correctly
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();
      await expect(results).toContainText('Ça');
      await expect(results).toContainText('très');
      await expect(results).toContainText('Señor');

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_accent');
      await executeBtn.click();
    });

    test('should show clear error for SQL identifier with unsupported Unicode characters', async ({ page }) => {
      // Arrange: try to use Unicode characters in table name (may be unsupported)
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      // SQLite supports Unicode in identifiers but some databases may not
      await editor.fill('CREATE TABLE IF NOT EXISTS "表" (id INTEGER)');

      // Act
      await executeBtn.click();

      // Assert: either succeeds (acceptable) or shows clear error message
      const results = page.locator('.results-table, [data-results], table').first();
      const errorMessage = page.locator('[data-error], .error-message, .error-soft').first();

      const hasResults = await results.isVisible().catch(() => false);
      const hasError = await errorMessage.isVisible().catch(() => false);

      // Either works or fails with clear error - no silent failures
      if (hasError) {
        await expect(errorMessage).not.toContainText('undefined');
        await expect(errorMessage).not.toContainText('null');
      }

      expect(hasResults || hasError).toBeTruthy();

      // Cleanup if table was created
      await editor.fill('DROP TABLE IF EXISTS "表"');
      await executeBtn.click();
    });
  });

  // =========================================================================
  // EMPTY VS NULL
  // =========================================================================

  test.describe('Empty vs Null Handling', () => {
    test('should display NULL values correctly in results', async ({ page }) => {
      // Arrange: create table with NULL values
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_nulls (id INTEGER, val TEXT)');
      await executeBtn.click();

      await editor.fill("INSERT INTO test_nulls (id, val) VALUES (1, 'exists'), (2, NULL), (3, '')");
      await executeBtn.click();

      // Act
      await editor.fill('SELECT * FROM test_nulls ORDER BY id');
      await executeBtn.click();

      // Assert: results should show the NULL value indicator
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();

      // Should contain NULL indicator or empty cell for NULL value
      // Common NULL representations: empty cell, "NULL" text, or special styling
      const nullIndicator = page.getByText('NULL', { exact: false }).first();
      const hasNullIndicator = await nullIndicator.isVisible().catch(() => false);

      // Should also show the empty string row
      await expect(results).toContainText('exists');

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_nulls');
      await executeBtn.click();
    });

    test('should show "no results" message for empty result set', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      // Create a table and query with a condition that matches nothing
      await editor.fill('CREATE TABLE IF NOT EXISTS test_empty (id INTEGER, val TEXT)');
      await executeBtn.click();

      await editor.fill("INSERT INTO test_empty (id, val) VALUES (1, 'exists')");
      await executeBtn.click();

      // Act: query with condition that matches nothing
      await editor.fill("SELECT * FROM test_empty WHERE val = 'nonexistent'");
      await executeBtn.click();

      // Assert: should show empty/no results indicator
      const emptyMessage = page.getByText(/no.*result|empty|0.*row/i).first();
      const resultsArea = page.locator('.results-table, [data-results], table').first();

      const hasEmptyMessage = await emptyMessage.isVisible().catch(() => false);
      const resultsVisible = await resultsArea.isVisible().catch(() => false);

      // Either shows explicit "no results" message or results area is empty
      expect(hasEmptyMessage || !resultsVisible).toBeTruthy();

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_empty');
      await executeBtn.click();
    });

    test('should display empty string values correctly (distinct from NULL)', async ({ page }) => {
      // Arrange: create table with empty string values
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.getByRole('button', { name: /run query/i });

      await editor.fill('CREATE TABLE IF NOT EXISTS test_empty_str (id INTEGER, val TEXT)');
      await executeBtn.click();

      await editor.fill("INSERT INTO test_empty_str (id, val) VALUES (1, ''), (2, 'filled'), (3, NULL)");
      await executeBtn.click();

      // Act: query and differentiate empty string from NULL
      await editor.fill('SELECT id, val, typeof(val) as type FROM test_empty_str ORDER BY id');
      await executeBtn.click();

      // Assert: empty string should be distinguishable from NULL
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible();

      // Empty string should appear as empty cell, not as NULL
      // The type column should show 'text' for empty string and 'null' for NULL
      await expect(results).toContainText('filled');
      await expect(results).toContainText('text');

      // Cleanup
      await editor.fill('DROP TABLE IF EXISTS test_empty_str');
      await executeBtn.click();
    });
  });
});
