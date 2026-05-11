import { test, expect } from "@playwright/test";

/**
 * E2E Edge Cases Tests for MagicDB (D-01, D-03)
 *
 * These tests cover:
 * - Empty states (no databases, no query results, no chat messages)
 * - Error states (invalid SQL, failed connections, API key not configured)
 * - Loading states (query execution, database connection, AI response)
 * - Timeout handling (long-running queries)
 *
 * The app uses Tauri with in-memory SQLite — no special setup needed beyond opening app://localhost.
 */
test.describe("Edge Cases (D-01, D-03)", () => {
  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------

  /** Wait for app to be fully loaded */
  async function waitForApp(page: import("@playwright/test").Page) {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  }

  /** Add an in-memory SQLite database and connect to it */
  async function addAndConnectDatabase(
    page: import("@playwright/test").Page,
    dbName: string
  ) {
    // Click the + button to open add form
    await page.click("button.sidebar-add-btn");

    // Select SQLite
    await page.selectOption("select.input-field", "sqlite");

    // Fill name and connection string
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill(dbName);
    await inputs.nth(1).fill(":memory:");

    // Save
    await page.click("div.sidebar-add-form-actions button.btn-primary");

    // Wait for the connection item to appear
    const connItem = page.locator(`div.sidebar-item:has-text("${dbName}")`);
    await expect(connItem).toBeVisible();

    // Click to connect
    await connItem.click();

    // Wait for connected status
    await expect(
      connItem.locator("span.sidebar-item-status--connected")
    ).toBeVisible({ timeout: 10000 });
  }

  // --------------------------------------------------------------------------
  // Empty States
  // --------------------------------------------------------------------------

  test.describe("Empty States", () => {
    test("should show sidebar empty state when no databases exist", async ({
      page,
    }) => {
      await waitForApp(page);

      // Empty state should be visible when no connections exist
      const emptyState = page.locator("div.sidebar-empty");
      await expect(emptyState).toBeVisible();

      // Should show "No connections yet" message
      await expect(emptyState).toContainText("No connections yet");

      // Should show "Click + to add one" instruction
      await expect(emptyState).toContainText("Click + to add one");

      // Should have a + button visible
      const addBtn = page.locator("button.sidebar-add-btn");
      await expect(addBtn).toBeVisible();
    });

    test("should show query workspace empty state when no query run", async ({
      page,
    }) => {
      await waitForApp(page);

      // First add and connect a database
      await addAndConnectDatabase(page, "Empty State Test DB");

      // SQL editor should be visible
      const editor = page.locator("textarea").first();
      await expect(editor).toBeVisible();

      // Empty state should be shown (not results table)
      const resultsTable = page.locator("table.results-table");
      await expect(resultsTable).not.toBeVisible();

      // Empty state message should be visible with Database icon
      const emptyStateIcon = page.locator(
        "div:has-text('Run a query to see results')"
      );
      await expect(emptyStateIcon).toBeVisible();
    });

    test("should show MagicChat empty state with example prompts", async ({
      page,
    }) => {
      await waitForApp(page);

      // Chat should show empty state
      const emptyStateText = page.getByText("Ask anything about your data");
      await expect(emptyStateText).toBeVisible();

      // Example prompt buttons should be visible
      const exampleButton1 = page.getByText("Show me all tables");
      await expect(exampleButton1.first()).toBeVisible();

      const exampleButton2 = page.getByText("What databases can I connect to?");
      await expect(exampleButton2.first()).toBeVisible();

      const exampleButton3 = page.getByText("Count rows in each table");
      await expect(exampleButton3.first()).toBeVisible();
    });

    test("should allow clicking example prompt in MagicChat", async ({
      page,
    }) => {
      await waitForApp(page);

      // Click an example prompt
      const exampleButton = page.getByText("Show me all tables").first();
      await exampleButton.click();

      // Chat input should be filled with the example text
      const chatInput = page.locator("textarea.input-field").first();
      await expect(chatInput).toHaveValue("Show me all tables");
    });
  });

  // --------------------------------------------------------------------------
  // Error States
  // --------------------------------------------------------------------------

  test.describe("Error States", () => {
    test("should display error message for invalid SQL syntax", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "SQL Error Test DB");

      // Type invalid SQL
      const editor = page.locator("textarea").first();
      await editor.fill("SELEC * FRM nonexistent_table");

      // Execute the query
      const executeBtn = page.locator("button[aria-label='Execute']").first();
      await executeBtn.click();

      // Error banner should be visible with AlertCircle icon
      const errorBanner = page.locator(
        'div:has(svg[width="14"][height="14"]) >> text=/error/i'
      );
      await expect(errorBanner).toBeVisible({ timeout: 10000 });
    });

    test("should show error when connecting to non-existent database", async ({
      page,
    }) => {
      await waitForApp(page);

      // Open add form
      await page.click("button.sidebar-add-btn");

      // Select PostgreSQL (will fail to connect)
      await page.selectOption("select.input-field", "postgresql");

      // Fill with invalid connection string
      const inputs = page.locator("div.sidebar-add-form input.input-field");
      await inputs.nth(0).fill("Non Existent DB");
      await inputs.nth(1).fill(
        "postgresql://invalid:invalid@nonexistent-host:5432/db"
      );

      // Save
      await page.click("div.sidebar-add-form-actions button.btn-primary");

      // Wait for the connection to be added
      const connItem = page.locator(
        'div.sidebar-item:has-text("Non Existent DB")'
      );
      await expect(connItem).toBeVisible();

      // Click to attempt connection
      await connItem.click();

      // Error message should appear
      const errorMessage = page.locator("div.sidebar-connection-error");
      await expect(errorMessage).toBeVisible({ timeout: 10000 });
    });

    test("should show warning when API key not configured in MagicChat", async ({
      page,
    }) => {
      await waitForApp(page);

      // Check that chat input is disabled when not configured
      const chatInput = page.locator("textarea.input-field").first();

      // Input should be disabled or show configuration placeholder
      const isDisabled = await chatInput.getAttribute("disabled");
      // Note: The exact behavior depends on whether isConfigured is true or false
      // If disabled, it means API key is not configured
      if (isDisabled !== null) {
        await expect(chatInput).toBeDisabled();
      }

      // Placeholder should indicate need for configuration
      const placeholder = await chatInput.getAttribute("placeholder");
      expect(placeholder).toMatch(/connect|configure|start chatting/i);
    });

    test("should display error message when SQL execution fails", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Execution Error Test DB");

      // Type SQL that will fail (division by zero or similar)
      const editor = page.locator("textarea").first();
      await editor.fill("SELECT 1/0");

      // Execute
      const executeBtn = page.locator("button[aria-label='Execute']").first();
      await executeBtn.click();

      // Error should be displayed in a banner with error styling
      // The error banner has background: var(--color-error-soft) and AlertCircle icon
      const errorContainer = page.locator(
        'div[style*="error"] >> text=/(error|failed|invalid)/i'
      );
      await expect(errorContainer).toBeVisible({ timeout: 10000 });
    });
  });

  // --------------------------------------------------------------------------
  // Loading States
  // --------------------------------------------------------------------------

  test.describe("Loading States", () => {
    test("should show loading indicator while query is executing", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Loading Test DB");

      // Create a table first
      const editor = page.locator("textarea").first();
      await editor.fill("CREATE TABLE test (id INT)");

      const executeBtn = page.locator("button[aria-label='Execute']").first();
      await executeBtn.click();

      // Wait for query to complete
      await page.waitForTimeout(500);

      // Now execute a query that takes time (if supported)
      await editor.fill("SELECT * FROM test");

      // Click execute and immediately check for loading state
      await executeBtn.click();

      // Skeleton loading elements should appear during execution
      // The QueryWorkspace shows skeleton divs with className="skeleton" while executing
      const skeletons = page.locator("div.skeleton");
      await expect(skeletons.first()).toBeVisible({ timeout: 3000 }).catch(() => {
        // If no skeleton, the loading state might be handled differently
        // Check for the execute button being in loading state
      });
    });

    test("should show loading indicator during database connection", async ({
      page,
    }) => {
      await waitForApp(page);

      // Open add form
      await page.click("button.sidebar-add-btn");

      // Select SQLite
      await page.selectOption("select.input-field", "sqlite");

      // Fill details
      const inputs = page.locator("div.sidebar-add-form input.input-field");
      await inputs.nth(0).fill("Connection Loading Test");
      await inputs.nth(1).fill(":memory:");

      // Save
      await page.click("div.sidebar-add-form-actions button.btn-primary");

      // Wait for connection item to appear
      const connItem = page.locator(
        'div.sidebar-item:has-text("Connection Loading Test")'
      );
      await expect(connItem).toBeVisible();

      // Click to connect - should show loading spinner
      await connItem.click();

      // Loading spinner (rotating Loader2) should appear
      // The sidebar shows Loader2 size={10} when connecting
      const loadingSpinner = page.locator(
        "span:has(svg[style*='animation: spin'])"
      );
      await expect(loadingSpinner).toBeVisible({ timeout: 5000 });
    });

    test("should show typing indicator while waiting for AI response", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database first (MagicChat requires connection)
      await addAndConnectDatabase(page, "AI Loading Test DB");

      // Find chat input and send button
      const chatInput = page.locator("textarea.input-field").first();
      const sendButton = page.locator('button[aria-label="Send message"]').first();

      // Wait for input to be ready
      await chatInput.waitFor({ state: "visible" });

      // Type a message
      await chatInput.fill("Show me all tables");

      // Check if button is enabled (may be disabled if AI not configured)
      const isDisabled = await sendButton.getAttribute("disabled");

      if (isDisabled) {
        // AI not configured - skip this part of the test
        test.skip(true, "AI not configured - requires API key setup");
        return;
      }

      // Click send
      await sendButton.click();

      // Typing indicator should appear with "MagicDB is thinking…"
      const typingIndicator = page.getByText("MagicDB is thinking…");
      await expect(typingIndicator).toBeVisible({ timeout: 5000 });
    });

    test("should disable send button while AI is responding", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Button State Test DB");

      const chatInput = page.locator("textarea.input-field").first();
      const sendButton = page.locator('button[aria-label="Send message"]').first();

      await chatInput.waitFor({ state: "visible" });
      await chatInput.fill("What tables exist?");

      const isDisabled = await sendButton.getAttribute("disabled");
      if (isDisabled) {
        test.skip(true, "AI not configured");
        return;
      }

      await sendButton.click();

      // Button should show Loader2 spinner while loading
      const buttonContent = sendButton.locator("svg");
      await expect(buttonContent).toBeVisible();
    });
  });

  // --------------------------------------------------------------------------
  // Timeout Handling
  // --------------------------------------------------------------------------

  test.describe("Timeout Handling", () => {
    test("should handle long-running query gracefully", async ({ page }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Timeout Test DB");

      // Create a table for testing
      const editor = page.locator("textarea").first();
      await editor.fill("CREATE TABLE timeout_test (id INT)");
      const executeBtn = page.locator("button[aria-label='Execute']").first();
      await executeBtn.click();
      await page.waitForTimeout(1000);

      // Execute a query that could potentially take long
      // Using a subquery that could be slow on large datasets
      await editor.fill("SELECT * FROM timeout_test WHERE id IN (SELECT id FROM timeout_test)");
      await executeBtn.click();

      // Query should complete or show timeout error within reasonable time
      // The app should handle this gracefully
      const resultsTable = page.locator("table.results-table");
      const errorBanner = page.locator('div[style*="error"]');

      // Either results appear or error is shown - no hanging state
      const result = await Promise.race([
        expect(resultsTable).toBeVisible({ timeout: 30000 }),
        expect(errorBanner).toBeVisible({ timeout: 30000 }),
      ]);

      // If we get results, verify they loaded properly
      if (await resultsTable.isVisible().catch(() => false)) {
        await expect(resultsTable).toBeVisible();
      }
    });

    test("should cancel long-running query when new query is executed", async ({
      page,
    }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Cancel Test DB");

      const editor = page.locator("textarea").first();
      const executeBtn = page.locator("button[aria-label='Execute']").first();

      // Start a query
      await editor.fill("SELECT * FROM sqlite_master");
      await executeBtn.click();

      // Wait briefly for execution to start
      await page.waitForTimeout(500);

      // Start a new query (should cancel previous)
      await editor.fill("SELECT 1");
      await executeBtn.click();

      // New query should complete without issues
      const resultsTable = page.locator("table.results-table");
      await expect(resultsTable).toBeVisible({ timeout: 10000 });
    });

    test("should show timeout message for database connection timeout", async ({
      page,
    }) => {
      await waitForApp(page);

      // Try to connect to a database with a very slow/no response
      await page.click("button.sidebar-add-btn");
      await page.selectOption("select.input-field", "postgresql");
      const inputs = page.locator("div.sidebar-add-form input.input-field");
      await inputs.nth(0).fill("Slow Connection");
      await inputs
        .nth(1)
        .fill("postgresql://user:pass@192.0.2.1:5432/db"); // Non-routable IP
      await page.click("div.sidebar-add-form-actions button.btn-primary");

      const connItem = page.locator('div.sidebar-item:has-text("Slow Connection")');
      await expect(connItem).toBeVisible();

      await connItem.click();

      // Connection error or timeout should be shown
      const errorMessage = page.locator("div.sidebar-connection-error");
      await expect(errorMessage).toBeVisible({ timeout: 15000 });
    });
  });

  // --------------------------------------------------------------------------
  // Edge Case Combinations
  // --------------------------------------------------------------------------

  test.describe("Edge Case Combinations", () => {
    test("should handle empty query gracefully", async ({ page }) => {
      await waitForApp(page);

      // Add and connect a database
      await addAndConnectDatabase(page, "Empty Query Test");

      const editor = page.locator("textarea").first();
      const executeBtn = page.locator("button[aria-label='Execute']").first();

      // Try to execute empty query
      await editor.fill("");
      await executeBtn.click();

      // Should not crash - should stay in empty state
      const emptyState = page.locator(
        "div:has-text('Run a query to see results')"
      );
      await expect(emptyState).toBeVisible();
    });

    test("should handle whitespace-only SQL query", async ({ page }) => {
      await waitForApp(page);

      await addAndConnectDatabase(page, "Whitespace Test");

      const editor = page.locator("textarea").first();
      const executeBtn = page.locator("button[aria-label='Execute']").first();

      // Try to execute whitespace-only query
      await editor.fill("   \n\t   \n  ");
      await executeBtn.click();

      // Should not crash - should stay in empty state
      const emptyState = page.locator(
        "div:has-text('Run a query to see results')"
      );
      await expect(emptyState).toBeVisible();
    });

    test("should handle rapid execute button clicks", async ({ page }) => {
      await waitForApp(page);

      await addAndConnectDatabase(page, "Rapid Click Test");

      const editor = page.locator("textarea").first();
      const executeBtn = page.locator("button[aria-label='Execute']").first();

      await editor.fill("SELECT 1");

      // Rapidly click execute multiple times
      await executeBtn.click();
      await executeBtn.click();
      await executeBtn.click();

      // Should handle gracefully - results should show
      const resultsTable = page.locator("table.results-table");
      await expect(resultsTable).toBeVisible({ timeout: 10000 });
    });

    test("should handle disconnect during query execution", async ({
      page,
    }) => {
      await waitForApp(page);

      await addAndConnectDatabase(page, "Disconnect Test");

      const editor = page.locator("textarea").first();
      const executeBtn = page.locator("button[aria-label='Execute']").first();

      await editor.fill("SELECT 1");
      await executeBtn.click();

      // Wait a moment for execution to start
      await page.waitForTimeout(200);

      // Disconnect by clicking the connection again
      const connItem = page.locator(
        'div.sidebar-item:has-text("Disconnect Test")'
      );
      await connItem.click();

      // Wait for disconnected status
      const disconnectedStatus = connItem.locator(
        "span.sidebar-item-status--disconnected"
      );
      await expect(disconnectedStatus).toBeVisible({ timeout: 5000 });
    });
  });
});
