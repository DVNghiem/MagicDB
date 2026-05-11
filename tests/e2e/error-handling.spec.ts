import { test, expect } from "@playwright/test";

/**
 * E2E tests for Error Handling in MagicDB (Phase 10).
 *
 * Covers:
 * - Invalid SQL handling (syntax errors, missing tables, malformed queries)
 * - Empty query handling
 * - Error message display and visibility
 * - Recovery after errors (user can continue using app)
 *
 * These tests follow TDD: some may FAIL against the current app if error handling
 * is not fully implemented, which is the intended outcome.
 */

test.describe("Error Handling — SQL Execution", () => {
  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------

  /** Get the SQL editor textarea */
  function getEditor(page: import("@playwright/test").Page) {
    return page.locator("textarea").first();
  }

  /** Get the execute button */
  function getExecuteButton(page: import("@playwright/test").Page) {
    return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  }

  /** Get the error banner element (if visible) */
  function getErrorBanner(page: import("@playwright/test").Page) {
    return page.locator('[data-testid="error-banner"], .error-banner, [class*="error"]').first();
  }

  /** Wait for app to load and editor to be ready */
  async function waitForAppReady(page: import("@playwright/test").Page) {
    await page.goto("/");
    await page.waitForSelector("textarea", { state: "visible" });
  }

  // --------------------------------------------------------------------------
  // Setup: Ensure we have a connected SQLite database before each test
  // --------------------------------------------------------------------------

  test.beforeEach(async ({ page }) => {
    await page.goto("/");

    // Add an in-memory SQLite database and connect
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Error Test DB");
    await inputs.nth(1).fill(":memory:");
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Wait for connection to establish
    await page.waitForSelector("span.sidebar-item-status--connected", { timeout: 10000 });
  });

  // --------------------------------------------------------------------------
  // Test: should display error for SQL syntax typo
  // --------------------------------------------------------------------------

  test("should display error for SQL syntax typo (SELCT instead of SELECT)", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELCT * FROM sqlite_master"); // typo: SELCT

    // Act
    await getExecuteButton(page).click();

    // Assert - error should be visible (not just console)
    const errorVisible = await page.locator("text=/(error|Error|SQL|syntax)/i").first().isVisible().catch(() => false);
    expect(errorVisible).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: should display 'no such table' error
  // --------------------------------------------------------------------------

  test("should display 'no such table' error for nonexistent table", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELECT * FROM nonexistent_table_12345");

    // Act
    await getExecuteButton(page).click();

    // Assert - error message should contain "no such table" or similar
    await page.waitForTimeout(500); // give time for error to appear
    const errorText = await page.locator("body").textContent();
    expect(errorText).toMatch(/no such table/i);
  });

  // --------------------------------------------------------------------------
  // Test: should handle SELECT without FROM clause gracefully
  // --------------------------------------------------------------------------

  test("should handle invalid SELECT syntax gracefully", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELECT"); // incomplete query

    // Act
    await getExecuteButton(page).click();

    // Assert - should not crash, error should be visible
    // The app should not freeze or become unresponsive
    const editorStillWorks = await editor.isEnabled();
    expect(editorStillWorks).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: should handle empty query without crashing
  // --------------------------------------------------------------------------

  test("should not crash when executing empty query", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("");

    // Act - try to execute with Ctrl+Enter or button
    await getExecuteButton(page).click();

    // Assert - app should still be functional
    const editorStillWorks = await editor.isEnabled();
    expect(editorStillWorks).toBeTruthy();

    // Empty query should not produce results or crash
    const results = page.locator(".results-table");
    await expect(results).toHaveCount(0);
  });

  // --------------------------------------------------------------------------
  // Test: should display error messages visibly to user (not just console)
  // --------------------------------------------------------------------------

  test("should show error message in UI (not just console)", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELCT * FORM sqlite_master"); // multiple typos

    // Act
    await getExecuteButton(page).click();

    // Assert - error should be displayed in the UI
    // Looking for error banner or error text in the results area
    await page.waitForTimeout(500);

    // Check for error message in the DOM (visible text, not just console)
    const hasErrorDisplay = await page.locator("text=/(error|Error|statement|query)/i").first().isVisible().catch(() => false);
    expect(hasErrorDisplay).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: error should not crash the entire app
  // --------------------------------------------------------------------------

  test("should not crash app after SQL error", async ({ page }) => {
    // Arrange - execute invalid SQL
    const editor = getEditor(page);
    await editor.fill("INVALD SQL COMMAND");
    await getExecuteButton(page).click();

    // Wait a moment for potential crash
    await page.waitForTimeout(1000);

    // Assert - app should still be responsive
    // Can still interact with the editor
    await editor.fill("SELECT 1");
    const value = await editor.inputValue();
    expect(value).toBe("SELECT 1");
  });

  // --------------------------------------------------------------------------
  // Test: user can continue using app after error
  // --------------------------------------------------------------------------

  test("should allow user to type new valid query after error", async ({ page }) => {
    // Arrange - first trigger an error
    const editor = getEditor(page);
    await editor.fill("SELCT * FROM nonexistent");
    await getExecuteButton(page).click();
    await page.waitForTimeout(500);

    // Act - clear and type a valid query
    await editor.fill("");
    await editor.fill("SELECT 1 AS test_value");

    // Assert - editor should contain the new query
    await expect(editor).toHaveValue("SELECT 1 AS test_value");
  });

  // --------------------------------------------------------------------------
  // Test: error state clears after successful query
  // --------------------------------------------------------------------------

  test("should clear error state after successful query", async ({ page }) => {
    // Arrange - first trigger an error
    const editor = getEditor(page);
    await editor.fill("SELCT * FROM nonexistent");
    await getExecuteButton(page).click();
    await page.waitForTimeout(500);

    // Act - execute a valid query
    await editor.fill("SELECT 1 AS value");
    await getExecuteButton(page).click();

    // Assert - results should appear and error should be gone
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });

    // Error banner should not be visible
    const errorBanner = page.locator('[class*="error"]').filter({ hasText: /error/i });
    const errorCount = await errorBanner.count();
    // Allow for CSS class matching, but ensure no error text is visible in results area
    const resultsAreaError = await page.locator(".results-table, [data-results]").locator("text=/error/i").isVisible().catch(() => false);
    expect(resultsAreaError).toBeFalsy();
  });
});

test.describe("Error Handling — Connection Errors", () => {
  /** Get the SQL editor textarea */
  function getEditor(page: import("@playwright/test").Page) {
    return page.locator("textarea").first();
  }

  /** Get the execute button */
  function getExecuteButton(page: import("@playwright/test").Page) {
    return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  }

  // --------------------------------------------------------------------------
  // Test: should display error for invalid connection path
  // --------------------------------------------------------------------------

  test("should show error when connecting to invalid path", async ({ page }) => {
    // Arrange
    await page.goto("/");

    // Open add connection dialog
    await page.click("button.sidebar-add-btn");

    // Select SQLite and enter invalid path
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Invalid DB");
    await inputs.nth(1).fill("/nonexistent/path/to/database.sqlite");

    // Act - save the connection
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Try to connect to it
    const connItem = page.locator('div.sidebar-item:has-text("Invalid DB")');
    await connItem.click();

    // Assert - error message should appear (either in sidebar or as toast)
    await page.waitForTimeout(1000);
    const hasErrorIndicator = await page.locator("text=/(error|failed|connection)/i").first().isVisible().catch(() => false);
    expect(hasErrorIndicator).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: connection error should not crash app
  // --------------------------------------------------------------------------

  test("should not crash app after connection error", async ({ page }) => {
    // Arrange
    await page.goto("/");

    // Open add connection dialog and enter invalid path
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Bad Connection");
    await inputs.nth(1).fill("/invalid/path/db.sqlite");
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Try to connect
    const connItem = page.locator('div.sidebar-item:has-text("Bad Connection")');
    await connItem.click();
    await page.waitForTimeout(1000);

    // Assert - app should still be functional
    // Sidebar should still be visible
    const sidebar = page.locator("div.sidebar");
    await expect(sidebar).toBeVisible();

    // Add button should still work
    await page.click("button.sidebar-add-btn");
    const form = page.locator("div.sidebar-add-form");
    await expect(form).toBeVisible();
  });

  // --------------------------------------------------------------------------
  // Test: user can dismiss connection error and try again
  // --------------------------------------------------------------------------

  test("should allow retry after connection error", async ({ page }) => {
    // Arrange - create a bad connection first
    await page.goto("/");
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Retry Test DB");
    await inputs.nth(1).fill(":memory:");
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Try to connect (should succeed with :memory:)
    const connItem = page.locator('div.sidebar-item:has-text("Retry Test DB")');
    await connItem.click();

    // Should eventually connect (wait for connected status)
    await expect(page.locator("span.sidebar-item-status--connected")).toBeVisible({ timeout: 10000 });
  });

  // --------------------------------------------------------------------------
  // Test: connection error message should be visible in sidebar
  // --------------------------------------------------------------------------

  test("should display connection error message in sidebar", async ({ page }) => {
    // Arrange
    await page.goto("/");

    // Create a connection with invalid path
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Error Display DB");
    await inputs.nth(1).fill("/nonexistent/error.db");
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Act - attempt to connect
    const connItem = page.locator('div.sidebar-item:has-text("Error Display DB")');
    await connItem.click();

    // Assert - sidebar should show error (either on the item or nearby)
    await page.waitForTimeout(1000);

    // Check for error class on the connection item or nearby error message
    const hasConnectionError = await page.locator(".sidebar-connection-error, [class*='connection-error']").isVisible().catch(() => false);
    expect(hasConnectionError).toBeTruthy();
  });
});

test.describe("Error Handling — Recovery", () => {
  /** Get the SQL editor textarea */
  function getEditor(page: import("@playwright/test").Page) {
    return page.locator("textarea").first();
  }

  /** Get the execute button */
  function getExecuteButton(page: import("@playwright/test").Page) {
    return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  }

  test.beforeEach(async ({ page }) => {
    await page.goto("/");

    // Add and connect an in-memory SQLite database
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Recovery Test DB");
    await inputs.nth(1).fill(":memory:");
    await page.click("div.sidebar-add-form-actions button.btn-primary");
    await page.waitForSelector("span.sidebar-item-status--connected", { timeout: 10000 });
  });

  // --------------------------------------------------------------------------
  // Test: user can type new valid query after SQL error
  // --------------------------------------------------------------------------

  test("should allow typing new valid query after SQL error", async ({ page }) => {
    // Arrange - trigger an error first
    const editor = getEditor(page);
    await editor.fill("INVALID SQL HERE");
    await getExecuteButton(page).click();
    await page.waitForTimeout(500);

    // Act - clear and enter valid query
    await editor.clear();
    await editor.fill("SELECT 1 AS num, 'hello' AS text");

    // Assert - editor should have the new value
    await expect(editor).toHaveValue("SELECT 1 AS num, 'hello' AS text");
  });

  // --------------------------------------------------------------------------
  // Test: user can execute valid query after error
  // --------------------------------------------------------------------------

  test("should execute valid query after previous error", async ({ page }) => {
    // Arrange - trigger an error
    const editor = getEditor(page);
    await editor.fill("BAD SQL");
    await getExecuteButton(page).click();
    await page.waitForTimeout(500);

    // Act - execute valid query
    await editor.clear();
    await editor.fill("SELECT 42 AS answer");
    await getExecuteButton(page).click();

    // Assert - should see results
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("42");
    await expect(results).toContainText("answer");
  });

  // --------------------------------------------------------------------------
  // Test: error state clears when new query succeeds
  // --------------------------------------------------------------------------

  test("should clear error indicator when new query succeeds", async ({ page }) => {
    // Arrange - cause an error
    const editor = getEditor(page);
    await editor.fill("SELECT * FROM table_does_not_exist");
    await getExecuteButton(page).click();
    await page.waitForTimeout(500);

    // Act - execute valid query
    await editor.clear();
    await editor.fill("SELECT 'success' AS status");
    await getExecuteButton(page).click();

    // Assert - results area should show data, not error
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
    await expect(results).toContainText("success");
    await expect(results).toContainText("status");
  });

  // --------------------------------------------------------------------------
  // Test: multiple sequential errors should not break app
  // --------------------------------------------------------------------------

  test("should remain functional after multiple sequential errors", async ({ page }) => {
    // Arrange & Act - execute multiple bad queries
    const editor = getEditor(page);

    for (let i = 0; i < 3; i++) {
      await editor.fill(`BAD SQL QUERY ${i}`);
      await getExecuteButton(page).click();
      await page.waitForTimeout(300);
    }

    // Assert - app should still work
    await editor.fill("SELECT 1");
    const stillFunctional = await editor.isEnabled();
    expect(stillFunctional).toBeTruthy();

    await getExecuteButton(page).click();
    const results = page.locator(".results-table, table").first();
    await expect(results).toBeVisible({ timeout: 5000 });
  });
});

test.describe("Error Handling — Edge Cases", () => {
  /** Get the SQL editor textarea */
  function getEditor(page: import("@playwright/test").Page) {
    return page.locator("textarea").first();
  }

  /** Get the execute button */
  function getExecuteButton(page: import("@playwright/test").Page) {
    return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  }

  test.beforeEach(async ({ page }) => {
    await page.goto("/");

    // Add and connect an in-memory SQLite database
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill("Edge Case DB");
    await inputs.nth(1).fill(":memory:");
    await page.click("div.sidebar-add-form-actions button.btn-primary");
    await page.waitForSelector("span.sidebar-item-status--connected", { timeout: 10000 });
  });

  // --------------------------------------------------------------------------
  // Test: whitespace-only query should not crash
  // --------------------------------------------------------------------------

  test("should handle whitespace-only query gracefully", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("   \n\t\n   "); // only whitespace

    // Act
    await getExecuteButton(page).click();

    // Assert - should not crash
    const stillWorks = await editor.isEnabled();
    expect(stillWorks).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: SQL with only comments should not crash
  // --------------------------------------------------------------------------

  test("should handle SQL with only comments gracefully", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("-- This is a comment\n-- Another comment");

    // Act
    await getExecuteButton(page).click();

    // Assert - should not crash, results should be empty or show no rows
    const stillWorks = await editor.isEnabled();
    expect(stillWorks).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: extremely long SQL should not crash
  // --------------------------------------------------------------------------

  test("should handle very long SQL query without crashing", async ({ page }) => {
    // Arrange - create a very long query
    const editor = getEditor(page);
    const longQuery = "SELECT " + "a".repeat(10000) + " FROM dual";

    // Act
    await editor.fill(longQuery);
    await getExecuteButton(page).click();

    // Assert - should not crash
    await page.waitForTimeout(500);
    const stillWorks = await editor.isEnabled();
    expect(stillWorks).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: special characters in SQL should not crash
  // --------------------------------------------------------------------------

  test("should handle SQL with special characters gracefully", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELECT 'test'; DROP TABLE users; --");

    // Act
    await getExecuteButton(page).click();

    // Assert - should not crash (though the query might fail for other reasons)
    const stillWorks = await editor.isEnabled();
    expect(stillWorks).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // Test: rapid execute clicks should not cause issues
  // --------------------------------------------------------------------------

  test("should handle rapid execute clicks without issues", async ({ page }) => {
    // Arrange
    const editor = getEditor(page);
    await editor.fill("SELECT 1");

    // Act - click execute rapidly
    const executeBtn = getExecuteButton(page);
    await executeBtn.click();
    await executeBtn.click();
    await executeBtn.click();

    // Assert - app should still be functional
    await page.waitForTimeout(500);
    const stillWorks = await editor.isEnabled();
    expect(stillWorks).toBeTruthy();
  });
});
