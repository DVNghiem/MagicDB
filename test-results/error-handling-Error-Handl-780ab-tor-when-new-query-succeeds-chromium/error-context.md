# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: error-handling.spec.ts >> Error Handling — Recovery >> should clear error indicator when new query succeeds
- Location: tests/e2e/error-handling.spec.ts:417:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  259 |     await page.waitForTimeout(1000);
  260 |     const hasErrorIndicator = await page.locator("text=/(error|failed|connection)/i").first().isVisible().catch(() => false);
  261 |     expect(hasErrorIndicator).toBeTruthy();
  262 |   });
  263 | 
  264 |   // --------------------------------------------------------------------------
  265 |   // Test: connection error should not crash app
  266 |   // --------------------------------------------------------------------------
  267 | 
  268 |   test("should not crash app after connection error", async ({ page }) => {
  269 |     // Arrange
  270 |     await page.goto("/");
  271 | 
  272 |     // Open add connection dialog and enter invalid path
  273 |     await page.click("button.sidebar-add-btn");
  274 |     await page.selectOption("select.input-field", "sqlite");
  275 |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  276 |     await inputs.nth(0).fill("Bad Connection");
  277 |     await inputs.nth(1).fill("/invalid/path/db.sqlite");
  278 |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  279 | 
  280 |     // Try to connect
  281 |     const connItem = page.locator('div.sidebar-item:has-text("Bad Connection")');
  282 |     await connItem.click();
  283 |     await page.waitForTimeout(1000);
  284 | 
  285 |     // Assert - app should still be functional
  286 |     // Sidebar should still be visible
  287 |     const sidebar = page.locator("div.sidebar");
  288 |     await expect(sidebar).toBeVisible();
  289 | 
  290 |     // Add button should still work
  291 |     await page.click("button.sidebar-add-btn");
  292 |     const form = page.locator("div.sidebar-add-form");
  293 |     await expect(form).toBeVisible();
  294 |   });
  295 | 
  296 |   // --------------------------------------------------------------------------
  297 |   // Test: user can dismiss connection error and try again
  298 |   // --------------------------------------------------------------------------
  299 | 
  300 |   test("should allow retry after connection error", async ({ page }) => {
  301 |     // Arrange - create a bad connection first
  302 |     await page.goto("/");
  303 |     await page.click("button.sidebar-add-btn");
  304 |     await page.selectOption("select.input-field", "sqlite");
  305 |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  306 |     await inputs.nth(0).fill("Retry Test DB");
  307 |     await inputs.nth(1).fill(":memory:");
  308 |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  309 | 
  310 |     // Try to connect (should succeed with :memory:)
  311 |     const connItem = page.locator('div.sidebar-item:has-text("Retry Test DB")');
  312 |     await connItem.click();
  313 | 
  314 |     // Should eventually connect (wait for connected status)
  315 |     await expect(page.locator("span.sidebar-item-status--connected")).toBeVisible({ timeout: 10000 });
  316 |   });
  317 | 
  318 |   // --------------------------------------------------------------------------
  319 |   // Test: connection error message should be visible in sidebar
  320 |   // --------------------------------------------------------------------------
  321 | 
  322 |   test("should display connection error message in sidebar", async ({ page }) => {
  323 |     // Arrange
  324 |     await page.goto("/");
  325 | 
  326 |     // Create a connection with invalid path
  327 |     await page.click("button.sidebar-add-btn");
  328 |     await page.selectOption("select.input-field", "sqlite");
  329 |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  330 |     await inputs.nth(0).fill("Error Display DB");
  331 |     await inputs.nth(1).fill("/nonexistent/error.db");
  332 |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  333 | 
  334 |     // Act - attempt to connect
  335 |     const connItem = page.locator('div.sidebar-item:has-text("Error Display DB")');
  336 |     await connItem.click();
  337 | 
  338 |     // Assert - sidebar should show error (either on the item or nearby)
  339 |     await page.waitForTimeout(1000);
  340 | 
  341 |     // Check for error class on the connection item or nearby error message
  342 |     const hasConnectionError = await page.locator(".sidebar-connection-error, [class*='connection-error']").isVisible().catch(() => false);
  343 |     expect(hasConnectionError).toBeTruthy();
  344 |   });
  345 | });
  346 | 
  347 | test.describe("Error Handling — Recovery", () => {
  348 |   /** Get the SQL editor textarea */
  349 |   function getEditor(page: import("@playwright/test").Page) {
  350 |     return page.locator("textarea").first();
  351 |   }
  352 | 
  353 |   /** Get the execute button */
  354 |   function getExecuteButton(page: import("@playwright/test").Page) {
  355 |     return page.locator(".btn-execute, [data-execute], button:has-text('Execute')").first();
  356 |   }
  357 | 
  358 |   test.beforeEach(async ({ page }) => {
> 359 |     await page.goto("/");
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  360 | 
  361 |     // Add and connect an in-memory SQLite database
  362 |     await page.click("button.sidebar-add-btn");
  363 |     await page.selectOption("select.input-field", "sqlite");
  364 |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  365 |     await inputs.nth(0).fill("Recovery Test DB");
  366 |     await inputs.nth(1).fill(":memory:");
  367 |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  368 |     await page.waitForSelector("span.sidebar-item-status--connected", { timeout: 10000 });
  369 |   });
  370 | 
  371 |   // --------------------------------------------------------------------------
  372 |   // Test: user can type new valid query after SQL error
  373 |   // --------------------------------------------------------------------------
  374 | 
  375 |   test("should allow typing new valid query after SQL error", async ({ page }) => {
  376 |     // Arrange - trigger an error first
  377 |     const editor = getEditor(page);
  378 |     await editor.fill("INVALID SQL HERE");
  379 |     await getExecuteButton(page).click();
  380 |     await page.waitForTimeout(500);
  381 | 
  382 |     // Act - clear and enter valid query
  383 |     await editor.clear();
  384 |     await editor.fill("SELECT 1 AS num, 'hello' AS text");
  385 | 
  386 |     // Assert - editor should have the new value
  387 |     await expect(editor).toHaveValue("SELECT 1 AS num, 'hello' AS text");
  388 |   });
  389 | 
  390 |   // --------------------------------------------------------------------------
  391 |   // Test: user can execute valid query after error
  392 |   // --------------------------------------------------------------------------
  393 | 
  394 |   test("should execute valid query after previous error", async ({ page }) => {
  395 |     // Arrange - trigger an error
  396 |     const editor = getEditor(page);
  397 |     await editor.fill("BAD SQL");
  398 |     await getExecuteButton(page).click();
  399 |     await page.waitForTimeout(500);
  400 | 
  401 |     // Act - execute valid query
  402 |     await editor.clear();
  403 |     await editor.fill("SELECT 42 AS answer");
  404 |     await getExecuteButton(page).click();
  405 | 
  406 |     // Assert - should see results
  407 |     const results = page.locator(".results-table, table").first();
  408 |     await expect(results).toBeVisible({ timeout: 5000 });
  409 |     await expect(results).toContainText("42");
  410 |     await expect(results).toContainText("answer");
  411 |   });
  412 | 
  413 |   // --------------------------------------------------------------------------
  414 |   // Test: error state clears when new query succeeds
  415 |   // --------------------------------------------------------------------------
  416 | 
  417 |   test("should clear error indicator when new query succeeds", async ({ page }) => {
  418 |     // Arrange - cause an error
  419 |     const editor = getEditor(page);
  420 |     await editor.fill("SELECT * FROM table_does_not_exist");
  421 |     await getExecuteButton(page).click();
  422 |     await page.waitForTimeout(500);
  423 | 
  424 |     // Act - execute valid query
  425 |     await editor.clear();
  426 |     await editor.fill("SELECT 'success' AS status");
  427 |     await getExecuteButton(page).click();
  428 | 
  429 |     // Assert - results area should show data, not error
  430 |     const results = page.locator(".results-table, table").first();
  431 |     await expect(results).toBeVisible({ timeout: 5000 });
  432 |     await expect(results).toContainText("success");
  433 |     await expect(results).toContainText("status");
  434 |   });
  435 | 
  436 |   // --------------------------------------------------------------------------
  437 |   // Test: multiple sequential errors should not break app
  438 |   // --------------------------------------------------------------------------
  439 | 
  440 |   test("should remain functional after multiple sequential errors", async ({ page }) => {
  441 |     // Arrange & Act - execute multiple bad queries
  442 |     const editor = getEditor(page);
  443 | 
  444 |     for (let i = 0; i < 3; i++) {
  445 |       await editor.fill(`BAD SQL QUERY ${i}`);
  446 |       await getExecuteButton(page).click();
  447 |       await page.waitForTimeout(300);
  448 |     }
  449 | 
  450 |     // Assert - app should still work
  451 |     await editor.fill("SELECT 1");
  452 |     const stillFunctional = await editor.isEnabled();
  453 |     expect(stillFunctional).toBeTruthy();
  454 | 
  455 |     await getExecuteButton(page).click();
  456 |     const results = page.locator(".results-table, table").first();
  457 |     await expect(results).toBeVisible({ timeout: 5000 });
  458 |   });
  459 | });
```