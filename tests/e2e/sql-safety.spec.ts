import { test, expect, Page } from "@playwright/test";

/**
 * E2E SQL Safety Tests for MagicDB
 *
 * Tests that the app handles malicious and destructive SQL safely:
 * - SQL injection attempts are blocked
 * - Destructive commands are rejected with clear errors
 * - The app doesn't crash on malformed/malicious input
 * - Database remains intact after blocked operations
 *
 * Uses in-memory SQLite (:memory:) - no real data at risk.
 */

/** Helper: connect to an in-memory SQLite database */
async function connectToInMemorySqlite(page: Page, dbName: string = "Safety Test DB"): Promise<void> {
  // Open add form
  await page.click("button.sidebar-add-btn");

  // Select SQLite
  await page.selectOption('select.input-field', "sqlite");

  // Fill name and connection string
  const inputs = page.locator("div.sidebar-add-form input.input-field");
  await inputs.nth(0).fill(dbName);
  await inputs.nth(1).fill(":memory:");

  // Save
  await page.click("div.sidebar-add-form-actions button.btn-primary");

  // Wait for form to close
  await expect(page.locator("div.sidebar-add-form")).toBeHidden();

  // Click the connection item to connect
  const connItem = page.locator(`div.sidebar-item:has-text("${dbName}")`);
  await connItem.click();

  // Wait for connected status
  await expect(connItem.locator("span.sidebar-item-status--connected")).toBeVisible({ timeout: 10000 });
}

/** Helper: get the SQL editor textarea */
function getEditor(page: Page) {
  return page.locator("textarea[data-editor], [data-sql-editor]").first();
}

/** Helper: execute SQL query */
async function executeQuery(page: Page): Promise<void> {
  const executeBtn = page.getByRole("button", { name: /run query/i });
  await executeBtn.click();
}

/** Helper: wait for error banner to appear */
async function waitForErrorBanner(page: Page): Promise<void> {
  const errorBanner = page.locator('[style*="color: var(--color-error)"], .results-error');
  await expect(errorBanner.or(page.locator('text="Blocked"'))).toBeVisible({ timeout: 5000 });
}

/** Helper: clear editor */
async function clearEditor(page: Page): Promise<void> {
  const editor = getEditor(page);
  await editor.clear();
}

/** Helper: fill editor with SQL */
async function fillEditor(page: Page, sql: string): Promise<void> {
  const editor = getEditor(page);
  await editor.fill(sql);
}

// =============================================================================
// Test Suite: SQL Injection Safety
// =============================================================================

test.describe("SQL Injection Safety", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await connectToInMemorySqlite(page);
    await clearEditor(page);
  });

  test("should block DROP TABLE sqlite_master", async ({ page }) => {
    // Arrange
    await fillEditor(page, "DROP TABLE sqlite_master;");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear with "Blocked" message
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|drop|dangerous/i);
  });

  test("should block DELETE FROM sqlite_master", async ({ page }) => {
    // Arrange
    await fillEditor(page, "DELETE FROM sqlite_master WHERE 1=1;");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|delete|dangerous/i);
  });

  test("should block DROP DATABASE command", async ({ page }) => {
    // Arrange
    await fillEditor(page, "DROP DATABASE magicdb");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|dangerous/i);
  });

  test("should block multiple statements with DROP", async ({ page }) => {
    // Arrange: first create a table (should be blocked by safety validator)
    // Multiple statements - second one is destructive
    await fillEditor(page, "SELECT 1; DROP TABLE users;");

    // Act
    await executeQuery(page);

    // Assert: error should be shown (either parse error or blocked)
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
  });

  test("should block INSERT INTO statement", async ({ page }) => {
    // Arrange
    await fillEditor(page, "INSERT INTO users (name) VALUES ('hacker')");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|insert|dangerous/i);
  });

  test("should block UPDATE statement", async ({ page }) => {
    // Arrange
    await fillEditor(page, "UPDATE users SET admin = true WHERE 1=1");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|update|dangerous/i);
  });

  test("should block TRUNCATE TABLE statement", async ({ page }) => {
    // Arrange
    await fillEditor(page, "TRUNCATE TABLE users");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|truncate|dangerous/i);
  });

  test("should block CREATE TABLE statement", async ({ page }) => {
    // Arrange
    await fillEditor(page, "CREATE TABLE hackers (id INT, name TEXT)");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|create|dangerous/i);
  });

  test("should block ALTER TABLE statement", async ({ page }) => {
    // Arrange
    await fillEditor(page, "ALTER TABLE users ADD COLUMN hacked BOOLEAN");

    // Act
    await executeQuery(page);

    // Assert: error banner should appear
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });
    await expect(errorBanner).toContainText(/blocked|alter|dangerous/i);
  });

  test("should allow safe SELECT query after blocking malicious one", async ({ page }) => {
    // Arrange: first trigger a block
    await fillEditor(page, "DROP TABLE users");
    await executeQuery(page);

    // Wait for error
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: now run a safe query
    await clearEditor(page);
    await fillEditor(page, "SELECT 1 as value");

    // Act
    await executeQuery(page);

    // Assert: results should appear (not still showing error)
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("value");
    await expect(results).toContainText("1");
  });
});

// =============================================================================
// Test Suite: Malicious Query Handling
// =============================================================================

test.describe("Malicious Query Handling", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await connectToInMemorySqlite(page);
    await clearEditor(page);
  });

  test("should handle very long SQL string (10000+ characters) gracefully", async ({ page }) => {
    // Arrange: create a very long SQL string (intentional pattern that shouldn't crash)
    const longSql = "SELECT " + "a".repeat(10000) + " as very_long_column_name";

    // This might timeout or be blocked, but app should handle gracefully
    await fillEditor(page, longSql);

    // Act
    await executeQuery(page);

    // Assert: app should respond (either error about length or results)
    // It should NOT crash the app or hang indefinitely
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    const results = page.locator(".results-table, table").first();

    // Either error or results should appear within timeout
    const response = await Promise.race([
      errorBanner.waitFor({ state: "visible", timeout: 8000 }).then(() => "error"),
      results.waitFor({ state: "visible", timeout: 8000 }).then(() => "results"),
    ]);

    // App handled it somehow - either blocked or executed
    expect(["error", "results"]).toContain(response);
  });

  test("should handle SQL with binary null bytes without crashing", async ({ page }) => {
    // Arrange: SQL with null bytes embedded
    const sqlWithNulls = "SELECT 'hello\x00world' as test";

    await fillEditor(page, sqlWithNulls);

    // Act
    await executeQuery(page);

    // Assert: app should handle gracefully - either show error or results
    // Should NOT crash the Tauri app
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    const results = page.locator(".results-table, table").first();

    const response = await Promise.race([
      errorBanner.waitFor({ state: "visible", timeout: 8000 }).then(() => "error"),
      results.waitFor({ state: "visible", timeout: 8000 }).then(() => "results"),
    ]);

    expect(["error", "results"]).toContain(response);
  });

  test("should handle SQL with multiple null bytes in sequence", async ({ page }) => {
    // Arrange
    const sqlWithNulls = "SELECT 'test\x00\x00\x00' as null_test, 'a'\x00'b' as mixed";

    await fillEditor(page, sqlWithNulls);

    // Act
    await executeQuery(page);

    // Assert: app should handle without crashing
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    const results = page.locator(".results-table, table").first();

    const response = await Promise.race([
      errorBanner.waitFor({ state: "visible", timeout: 8000 }).then(() => "error"),
      results.waitFor({ state: "visible", timeout: 8000 }).then(() => "results"),
    ]);

    expect(["error", "results"]).toContain(response);
  });

  test("should handle deeply nested subqueries safely", async ({ page }) => {
    // Arrange: create deeply nested queries (50 levels deep)
    // This tests for stack overflow / recursion issues
    let nestedSql = "SELECT 1";
    for (let i = 0; i < 50; i++) {
      nestedSql = `SELECT * FROM (${nestedSql}) AS nested_${i}`;
    }

    await fillEditor(page, nestedSql);

    // Act
    await executeQuery(page);

    // Assert: should either timeout safely or return results or error
    // App should NOT crash
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    const results = page.locator(".results-table, table").first();

    const response = await Promise.race([
      errorBanner.waitFor({ state: "visible", timeout: 10000 }).then(() => "error"),
      results.waitFor({ state: "visible", timeout: 10000 }).then(() => "results"),
    ]);

    expect(["error", "results"]).toContain(response);
  });

  test("should handle SQL with only whitespace gracefully", async ({ page }) => {
    // Arrange
    await fillEditor(page, "   \n\t   \n  ");

    // Act
    await executeQuery(page);

    // Assert: app should handle empty/whitespace query
    // May show "no statement found" error or just do nothing harmful
    // App should NOT crash
    await page.waitForTimeout(1000);
  });

  test("should handle SQL with special characters without crashing", async ({ page }) => {
    // Arrange: SQL with various special characters
    const specialCharSql = "SELECT '!@#$%^&*()_+-=[]{}|;:,.<>?' as special_chars, '\"' as double_quote, '`' as backtick";

    await fillEditor(page, specialCharSql);

    // Act
    await executeQuery(page);

    // Assert: app should handle special characters
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });

  test("should handle SQL comment injection attempts", async ({ page }) => {
    // Arrange: SQL with comment-based injection
    await fillEditor(page, "SELECT 1; -- DROP TABLE users");

    // Act
    await executeQuery(page);

    // Assert: should either execute the SELECT or show error for the comment
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    const results = page.locator(".results-table, table").first();

    const response = await Promise.race([
      errorBanner.waitFor({ state: "visible", timeout: 5000 }).then(() => "error"),
      results.waitFor({ state: "visible", timeout: 5000 }).then(() => "results"),
    ]);

    expect(["error", "results"]).toContain(response);
  });

  test("should handle extremely large numbers in SQL", async ({ page }) => {
    // Arrange
    const bigNumberSql = "SELECT 99999999999999999999999999999 as huge_number, 0.000000000000000000000000000001 as tiny_number";

    await fillEditor(page, bigNumberSql);

    // Act
    await executeQuery(page);

    // Assert: app handles numeric edge cases
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });
});

// =============================================================================
// Test Suite: Read-Only Safety
// =============================================================================

test.describe("Read-Only Safety", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await connectToInMemorySqlite(page, "ReadOnly Safety DB");
    await clearEditor(page);
  });

  test("should maintain database integrity after blocked DROP TABLE", async ({ page }) => {
    // Arrange: try to drop sqlite_master
    await fillEditor(page, "DROP TABLE sqlite_master");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional with a safe query
    await clearEditor(page);
    await fillEditor(page, "SELECT name FROM sqlite_master WHERE type='table' LIMIT 10");

    await executeQuery(page);

    // Assert: query should still work - database is intact
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });

  test("should maintain database integrity after blocked DELETE", async ({ page }) => {
    // Arrange: first create a table (via safe means - won't work, but tests behavior)
    // Then try DELETE
    await fillEditor(page, "DELETE FROM sqlite_master");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional
    await clearEditor(page);
    await fillEditor(page, "SELECT COUNT(*) as table_count FROM sqlite_master WHERE type='table'");

    await executeQuery(page);

    // Assert: query should still work
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("table_count");
  });

  test("should maintain database integrity after blocked UPDATE", async ({ page }) => {
    // Arrange
    await fillEditor(page, "UPDATE sqlite_master SET name='hacked'");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional
    await clearEditor(page);
    await fillEditor(page, "SELECT 1 as healthy_check");

    await executeQuery(page);

    // Assert
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("healthy_check");
    await expect(results).toContainText("1");
  });

  test("should maintain database integrity after blocked TRUNCATE", async ({ page }) => {
    // Arrange
    await fillEditor(page, "TRUNCATE TABLE sqlite_master");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional
    await clearEditor(page);
    await fillEditor(page, "SELECT 1");

    await executeQuery(page);

    // Assert
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });

  test("should maintain database integrity after blocked CREATE", async ({ page }) => {
    // Arrange
    await fillEditor(page, "CREATE TABLE hacked (id INT)");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional
    await clearEditor(page);
    await fillEditor(page, "SELECT 1 as db_still_works");

    await executeQuery(page);

    // Assert
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("db_still_works");
  });

  test("should maintain database integrity after blocked ALTER", async ({ page }) => {
    // Arrange
    await fillEditor(page, "ALTER TABLE sqlite_master ADD COLUMN hacked BOOLEAN");
    await executeQuery(page);

    // Assert: error should be shown
    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Act: verify database is still functional
    await clearEditor(page);
    await fillEditor(page, "SELECT name FROM sqlite_master LIMIT 1");

    await executeQuery(page);

    // Assert
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });

  test("should allow multiple sequential safe queries after blocking malicious ones", async ({ page }) => {
    // Arrange: cycle through various blocked queries and safe queries

    const blockedQueries = [
      "DROP TABLE users",
      "DELETE FROM sqlite_master",
      "UPDATE users SET admin=1",
      "INSERT INTO users VALUES(1)",
      "CREATE TABLE evil (id INT)",
      "TRUNCATE TABLE users",
    ];

    for (const blockedSql of blockedQueries) {
      await clearEditor(page);
      await fillEditor(page, blockedSql);
      await executeQuery(page);

      const errorBanner = page.locator('div[style*="--color-error-soft"]');
      await expect(errorBanner).toBeVisible({ timeout: 5000 });
    }

    // Act: run a series of safe queries sequentially
    const safeQueries = [
      "SELECT 1 as n",
      "SELECT 'still' as word, 'working' as another",
      "SELECT 2+2 as math",
      "SELECT NULL as empty_value",
    ];

    for (const safeSql of safeQueries) {
      await clearEditor(page);
      await fillEditor(page, safeSql);
      await executeQuery(page);

      const results = page.locator(".results-table, table").first();
      await expect(results).toBeVisible({ timeout: 5000 });
    }
  });

  test("should handle rapid switching between blocked and allowed queries", async ({ page }) => {
    // Arrange & Act: rapid alternation
    for (let i = 0; i < 5; i++) {
      // Blocked query
      await fillEditor(page, "DROP TABLE sqlite_master");
      await executeQuery(page);

      const errorBanner = page.locator('div[style*="--color-error-soft"]');
      await expect(errorBanner).toBeVisible({ timeout: 5000 });

      // Safe query
      await clearEditor(page);
      await fillEditor(page, "SELECT 1");
      await executeQuery(page);

      const results = page.locator(".results-table, table").first();
      await expect(results).toBeVisible({ timeout: 5000 });
    }
  });
});

// =============================================================================
// Test Suite: Error Message Clarity
// =============================================================================

test.describe("Error Message Clarity", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await connectToInMemorySqlite(page, "Error Message DB");
    await clearEditor(page);
  });

  test("should show clear error for DROP TABLE attempt", async ({ page }) => {
    await fillEditor(page, "DROP TABLE users");
    await executeQuery(page);

    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Error message should be informative (contain relevant keywords)
    const errorText = await errorBanner.textContent();
    expect(errorText).toMatch(/drop|blocked|select|dangerous/i);
  });

  test("should show clear error for DELETE attempt", async ({ page }) => {
    await fillEditor(page, "DELETE FROM users");
    await executeQuery(page);

    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    const errorText = await errorBanner.textContent();
    expect(errorText).toMatch(/delete|blocked|select|dangerous/i);
  });

  test("should show clear error for INSERT attempt", async ({ page }) => {
    await fillEditor(page, "INSERT INTO users VALUES (1)");
    await executeQuery(page);

    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    const errorText = await errorBanner.textContent();
    expect(errorText).toMatch(/insert|blocked|select|dangerous/i);
  });

  test("should show clear error for UPDATE attempt", async ({ page }) => {
    await fillEditor(page, "UPDATE users SET name='test'");
    await executeQuery(page);

    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    const errorText = await errorBanner.textContent();
    expect(errorText).toMatch(/update|blocked|select|dangerous/i);
  });

  test("should clear previous error when running new query", async ({ page }) => {
    // First trigger an error
    await fillEditor(page, "DROP TABLE users");
    await executeQuery(page);

    const errorBanner = page.locator('div[style*="--color-error-soft"]');
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Now run a valid query
    await clearEditor(page);
    await fillEditor(page, "SELECT 1");
    await executeQuery(page);

    // Assert: results should appear and error should be gone
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });

    // Error banner should no longer be visible with error content
    await expect(errorBanner).not.toContainText(/drop|blocked/i);
  });
});
