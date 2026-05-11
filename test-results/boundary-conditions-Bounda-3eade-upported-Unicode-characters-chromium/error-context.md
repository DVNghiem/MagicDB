# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: boundary-conditions.spec.ts >> Boundary Conditions >> Unicode Data >> should show clear error for SQL identifier with unsupported Unicode characters
- Location: tests/e2e/boundary-conditions.spec.ts:273:5

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * Boundary Conditions E2E Tests
  5   |  *
  6   |  * Tests cover edge cases for:
  7   |  * - Long SQL queries (10,000+ chars, nested subqueries, many columns)
  8   |  * - Large result sets (sqlite_master, 100 rows, scrolling)
  9   |  * - Unicode data (Chinese, emoji, accented chars, identifiers)
  10  |  * - Empty vs null handling (NULL, empty results, empty strings)
  11  |  *
  12  |  * Prerequisites: App must be running with a SQLite database connection.
  13  |  */
  14  | 
  15  | test.describe('Boundary Conditions', () => {
  16  |   test.beforeEach(async ({ page }) => {
> 17  |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  18  |   });
  19  | 
  20  |   // =========================================================================
  21  |   // LONG SQL QUERIES
  22  |   // =========================================================================
  23  | 
  24  |   test.describe('Long SQL Queries', () => {
  25  |     test('should handle very long SQL string (10,000+ characters) without freezing', async ({ page }) => {
  26  |       // Arrange: build a 10,000+ character SQL string
  27  |       const longAlias = 'a'.repeat(500);
  28  |       const longSelect = Array.from({ length: 50 }, (_, i) => `${longAlias}${i} as ${longAlias}${i}`).join(', ');
  29  |       const longSql = `SELECT ${longSelect} FROM (SELECT 1 as ${longAlias})`;
  30  | 
  31  |       // Act: execute the long query
  32  |       const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
  33  |       await editor.fill(longSql);
  34  | 
  35  |       const executeBtn = page.getByRole('button', { name: /run query/i });
  36  |       await executeBtn.click();
  37  | 
  38  |       // Assert: results should appear without freezing/crashing
  39  |       const results = page.locator('.results-table, [data-results], table').first();
  40  |       await expect(results).toBeVisible({ timeout: 30000 });
  41  |     });
  42  | 
  43  |     test('should handle SQL with many nested subqueries gracefully', async ({ page }) => {
  44  |       // Arrange: build deeply nested subqueries (20 levels deep)
  45  |       let nestedSql = 'SELECT 1 as value';
  46  |       for (let i = 0; i < 20; i++) {
  47  |         nestedSql = `SELECT * FROM (${nestedSql} as t${i})`;
  48  |       }
  49  | 
  50  |       // Act: execute nested query
  51  |       const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
  52  |       await editor.fill(nestedSql);
  53  | 
  54  |       const executeBtn = page.getByRole('button', { name: /run query/i });
  55  |       await executeBtn.click();
  56  | 
  57  |       // Assert: should handle gracefully - results visible or meaningful error shown
  58  |       const results = page.locator('.results-table, [data-results], table').first();
  59  |       const errorMessage = page.locator('[data-error], .error-message, .error-soft').first();
  60  | 
  61  |       const hasResults = await results.isVisible().catch(() => false);
  62  |       const hasError = await errorMessage.isVisible().catch(() => false);
  63  | 
  64  |       expect(hasResults || hasError).toBeTruthy();
  65  |     });
  66  | 
  67  |     test('should show meaningful error for SQL with 1000+ columns in SELECT', async ({ page }) => {
  68  |       // Arrange: generate SELECT with 1000+ columns
  69  |       const manyColumns = Array.from({ length: 1000 }, (_, i) => `1 as col${i}`).join(', ');
  70  |       const wideSql = `SELECT ${manyColumns} FROM (SELECT 1)`;
  71  | 
  72  |       // Act: execute wide query
  73  |       const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
  74  |       await editor.fill(wideSql);
  75  | 
  76  |       const executeBtn = page.getByRole('button', { name: /run query/i });
  77  |       await executeBtn.click();
  78  | 
  79  |       // Assert: either renders results or shows meaningful error (not a crash)
  80  |       const results = page.locator('.results-table, [data-results], table').first();
  81  |       const errorMessage = page.locator('[data-error], .error-message, .error-soft').first();
  82  | 
  83  |       const hasResults = await results.isVisible().catch(() => false);
  84  |       const hasError = await errorMessage.isVisible().catch(() => false);
  85  | 
  86  |       expect(hasResults || hasError).toBeTruthy();
  87  |     });
  88  |   });
  89  | 
  90  |   // =========================================================================
  91  |   // LARGE RESULT SETS
  92  |   // =========================================================================
  93  | 
  94  |   test.describe('Large Result Sets', () => {
  95  |     test('should display results from sqlite_master table', async ({ page }) => {
  96  |       // Arrange
  97  |       const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
  98  |       await editor.fill('SELECT * FROM sqlite_master');
  99  | 
  100 |       // Act
  101 |       const executeBtn = page.getByRole('button', { name: /run query/i });
  102 |       await executeBtn.click();
  103 | 
  104 |       // Assert: table/result should render
  105 |       const results = page.locator('.results-table, [data-results], table').first();
  106 |       await expect(results).toBeVisible();
  107 |     });
  108 | 
  109 |     test('should display all rows when querying table with 100 rows', async ({ page }) => {
  110 |       // Arrange: create a table with 100 rows
  111 |       const createTableSql = 'CREATE TABLE IF NOT EXISTS test_100_rows (id INTEGER PRIMARY KEY, value TEXT)';
  112 |       const insertSql = `INSERT INTO test_100_rows (value) SELECT 'row_' || n FROM (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10) AS numbers(n)`;
  113 | 
  114 |       const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
  115 |       await editor.fill(createTableSql);
  116 |       const executeBtn = page.getByRole('button', { name: /run query/i });
  117 |       await executeBtn.click();
```