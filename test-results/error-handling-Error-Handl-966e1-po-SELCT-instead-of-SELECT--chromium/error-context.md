# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: error-handling.spec.ts >> Error Handling — SQL Execution >> should display error for SQL syntax typo (SELCT instead of SELECT)
- Location: tests/e2e/error-handling.spec.ts:65:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | 
  3   | /**
  4   |  * E2E tests for Error Handling in MagicDB (Phase 10).
  5   |  *
  6   |  * Covers:
  7   |  * - Invalid SQL handling (syntax errors, missing tables, malformed queries)
  8   |  * - Empty query handling
  9   |  * - Error message display and visibility
  10  |  * - Recovery after errors (user can continue using app)
  11  |  *
  12  |  * These tests follow TDD: some may FAIL against the current app if error handling
  13  |  * is not fully implemented, which is the intended outcome.
  14  |  */
  15  | 
  16  | test.describe("Error Handling — SQL Execution", () => {
  17  |   // --------------------------------------------------------------------------
  18  |   // Helpers
  19  |   // --------------------------------------------------------------------------
  20  | 
  21  |   /** Get the SQL editor textarea */
  22  |   function getEditor(page: import("@playwright/test").Page) {
  23  |     return page.locator("textarea").first();
  24  |   }
  25  | 
  26  |   /** Get the execute button */
  27  |   function getExecuteButton(page: import("@playwright/test").Page) {
  28  |     return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  29  |   }
  30  | 
  31  |   /** Get the error banner element (if visible) */
  32  |   function getErrorBanner(page: import("@playwright/test").Page) {
  33  |     return page.locator('[data-testid="error-banner"], .error-banner, [class*="error"]').first();
  34  |   }
  35  | 
  36  |   /** Wait for app to load and editor to be ready */
  37  |   async function waitForAppReady(page: import("@playwright/test").Page) {
  38  |     await page.goto("/");
  39  |     await page.waitForSelector("textarea", { state: "visible" });
  40  |   }
  41  | 
  42  |   // --------------------------------------------------------------------------
  43  |   // Setup: Ensure we have a connected SQLite database before each test
  44  |   // --------------------------------------------------------------------------
  45  | 
  46  |   test.beforeEach(async ({ page }) => {
> 47  |     await page.goto("/");
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  48  | 
  49  |     // Add an in-memory SQLite database and connect
  50  |     await page.click("button.sidebar-add-btn");
  51  |     await page.selectOption("select.input-field", "sqlite");
  52  |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  53  |     await inputs.nth(0).fill("Error Test DB");
  54  |     await inputs.nth(1).fill(":memory:");
  55  |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  56  | 
  57  |     // Wait for connection to establish
  58  |     await page.waitForSelector("span.sidebar-item-status--connected", { timeout: 10000 });
  59  |   });
  60  | 
  61  |   // --------------------------------------------------------------------------
  62  |   // Test: should display error for SQL syntax typo
  63  |   // --------------------------------------------------------------------------
  64  | 
  65  |   test("should display error for SQL syntax typo (SELCT instead of SELECT)", async ({ page }) => {
  66  |     // Arrange
  67  |     const editor = getEditor(page);
  68  |     await editor.fill("SELCT * FROM sqlite_master"); // typo: SELCT
  69  | 
  70  |     // Act
  71  |     await getExecuteButton(page).click();
  72  | 
  73  |     // Assert - error should be visible (not just console)
  74  |     const errorVisible = await page.locator("text=/(error|Error|SQL|syntax)/i").first().isVisible().catch(() => false);
  75  |     expect(errorVisible).toBeTruthy();
  76  |   });
  77  | 
  78  |   // --------------------------------------------------------------------------
  79  |   // Test: should display 'no such table' error
  80  |   // --------------------------------------------------------------------------
  81  | 
  82  |   test("should display 'no such table' error for nonexistent table", async ({ page }) => {
  83  |     // Arrange
  84  |     const editor = getEditor(page);
  85  |     await editor.fill("SELECT * FROM nonexistent_table_12345");
  86  | 
  87  |     // Act
  88  |     await getExecuteButton(page).click();
  89  | 
  90  |     // Assert - error message should contain "no such table" or similar
  91  |     await page.waitForTimeout(500); // give time for error to appear
  92  |     const errorText = await page.locator("body").textContent();
  93  |     expect(errorText).toMatch(/no such table/i);
  94  |   });
  95  | 
  96  |   // --------------------------------------------------------------------------
  97  |   // Test: should handle SELECT without FROM clause gracefully
  98  |   // --------------------------------------------------------------------------
  99  | 
  100 |   test("should handle invalid SELECT syntax gracefully", async ({ page }) => {
  101 |     // Arrange
  102 |     const editor = getEditor(page);
  103 |     await editor.fill("SELECT"); // incomplete query
  104 | 
  105 |     // Act
  106 |     await getExecuteButton(page).click();
  107 | 
  108 |     // Assert - should not crash, error should be visible
  109 |     // The app should not freeze or become unresponsive
  110 |     const editorStillWorks = await editor.isEnabled();
  111 |     expect(editorStillWorks).toBeTruthy();
  112 |   });
  113 | 
  114 |   // --------------------------------------------------------------------------
  115 |   // Test: should handle empty query without crashing
  116 |   // --------------------------------------------------------------------------
  117 | 
  118 |   test("should not crash when executing empty query", async ({ page }) => {
  119 |     // Arrange
  120 |     const editor = getEditor(page);
  121 |     await editor.fill("");
  122 | 
  123 |     // Act - try to execute with Ctrl+Enter or button
  124 |     await getExecuteButton(page).click();
  125 | 
  126 |     // Assert - app should still be functional
  127 |     const editorStillWorks = await editor.isEnabled();
  128 |     expect(editorStillWorks).toBeTruthy();
  129 | 
  130 |     // Empty query should not produce results or crash
  131 |     const results = page.locator(".results-table");
  132 |     await expect(results).toHaveCount(0);
  133 |   });
  134 | 
  135 |   // --------------------------------------------------------------------------
  136 |   // Test: should display error messages visibly to user (not just console)
  137 |   // --------------------------------------------------------------------------
  138 | 
  139 |   test("should show error message in UI (not just console)", async ({ page }) => {
  140 |     // Arrange
  141 |     const editor = getEditor(page);
  142 |     await editor.fill("SELCT * FORM sqlite_master"); // multiple typos
  143 | 
  144 |     // Act
  145 |     await getExecuteButton(page).click();
  146 | 
  147 |     // Assert - error should be displayed in the UI
```