import { test, expect } from "@playwright/test";

/**
 * E2E tests for Sidebar (D-01) and in-memory SQLite / Tauri app (D-03).
 *
 * These tests cover the database connection management UI:
 * - Displaying the sidebar with database list
 * - Opening the add database dialog
 * - Adding a new in-memory SQLite database
 * - Connecting to a database
 * - Disconnecting from a database
 * - Deleting a database
 *
 * The app uses Tauri with in-memory SQLite — no special setup needed beyond opening app://localhost.
 */
test.describe("Sidebar — D-01 / D-03", () => {
  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------

  /** Wait for sidebar to be visible after app load */
  async function waitForSidebar(page: import("@playwright/test").Page) {
    await page.waitForSelector('div.sidebar', { state: "visible" });
  }

  /** Click the + (add connection) button */
  async function clickAddButton(page: import("@playwright/test").Page) {
    await page.click('button.sidebar-add-btn');
  }

  /** Select SQLite from the DB type dropdown */
  async function selectSqliteDbType(page: import("@playwright/test").Page) {
    await page.selectOption('select.input-field', "sqlite");
  }

  /** Fill the connection name field */
  async function fillConnectionName(page: import("@playwright/test").Page, name: string) {
    const inputs = page.locator('div.sidebar-add-form input.input-field');
    // First input is connection name
    await inputs.nth(0).fill(name);
  }

  /** Fill the connection string field */
  async function fillConnectionString(page: import("@playwright/test").Page, connStr: string) {
    const inputs = page.locator('div.sidebar-add-form input.input-field');
    // Second input is connection string
    await inputs.nth(1).fill(connStr);
  }

  /** Click the Save button inside the add/edit form */
  async function clickSaveButton(page: import("@playwright/test").Page) {
    await page.click('div.sidebar-add-form-actions button.btn-primary');
  }

  /** Click the delete button on a sidebar item by connection name */
  async function clickDeleteButton(page: import("@playwright/test").Page, connectionName: string) {
    // The delete button has aria-label "Delete {name}"
    await page.click(`button[aria-label="Delete ${connectionName}"]`);
    // Handle the native confirm dialog — accept it
    page.on("dialog", (dialog) => dialog.accept());
  }

  /** Get a connection item element by name */
  function getConnectionItem(page: import("@playwright/test").Page, name: string) {
    return page.locator(`div.sidebar-item:has-text("${name}")`);
  }

  // --------------------------------------------------------------------------
  // Test: should display sidebar with database list
  // --------------------------------------------------------------------------
  test("should display sidebar with database list", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    // Sidebar container should be visible
    const sidebar = page.locator("div.sidebar");
    await expect(sidebar).toBeVisible();

    // Header label "Connections" should be present
    await expect(page.locator("span.sidebar-header-label")).toHaveText("Connections");

    // Add button should be present
    const addBtn = page.locator("button.sidebar-add-btn");
    await expect(addBtn).toBeVisible();

    // List container should be present
    const list = page.locator("div.sidebar-list");
    await expect(list).toBeVisible();

    // Either empty state OR list of connections is shown
    const emptyState = page.locator("div.sidebar-empty");
    const hasEmptyState = await emptyState.isVisible().catch(() => false);
    if (hasEmptyState) {
      await expect(emptyState).toContainText("No connections yet");
    } else {
      // If connections exist, list items should be visible
      const items = page.locator("div.sidebar-item");
      await expect(items.first()).toBeVisible();
    }
  });

  // --------------------------------------------------------------------------
  // Test: should open add database dialog
  // --------------------------------------------------------------------------
  test("should open add database dialog", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    // Click the + button
    await clickAddButton(page);

    // Add form should become visible
    const form = page.locator("div.sidebar-add-form");
    await expect(form).toBeVisible();

    // Name input should be focused (autoFocus) and empty
    const nameInput = page.locator('div.sidebar-add-form input.input-field').first();
    await expect(nameInput).toBeFocused();

    // DB type selector should default to postgresql
    const dbTypeSelect = page.locator("div.sidebar-add-form select.input-field");
    await expect(dbTypeSelect).toHaveValue("postgresql");

    // Connection string input should be visible
    const connStrInput = page.locator('div.sidebar-add-form input.input-field').nth(1);
    await expect(connStrInput).toBeVisible();

    // Form action buttons (Test, Cancel/X, Save) should be visible
    await expect(page.locator("div.sidebar-add-form-actions")).toBeVisible();
  });

  // --------------------------------------------------------------------------
  // Test: should add a new in-memory SQLite database
  // --------------------------------------------------------------------------
  test("should add a new in-memory SQLite database", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    const dbName = "Test SQLite DB";
    const connStr = ":memory:";

    // 1. Open add form
    await clickAddButton(page);
    const form = page.locator("div.sidebar-add-form");
    await expect(form).toBeVisible();

    // 2. Select SQLite
    await selectSqliteDbType(page);
    await expect(page.locator("div.sidebar-add-form select.input-field")).toHaveValue("sqlite");

    // 3. Fill name and connection string
    await fillConnectionName(page, dbName);
    await fillConnectionString(page, connStr);

    // 4. Save
    await clickSaveButton(page);

    // 5. Form should close
    await expect(form).toBeHidden();

    // 6. The new connection should appear in the list
    const connItem = getConnectionItem(page, dbName);
    await expect(connItem).toBeVisible();

    // It should have the sqlite status indicator (disconnected by default)
    const status = connItem.locator("span.sidebar-item-status");
    await expect(status).toBeVisible();
  });

  // --------------------------------------------------------------------------
  // Test: should connect to a database
  // --------------------------------------------------------------------------
  test("should connect to a database", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    const dbName = "Connect Test DB";
    const connStr = ":memory:";

    // First add an in-memory SQLite database
    await clickAddButton(page);
    await selectSqliteDbType(page);
    await fillConnectionName(page, dbName);
    await fillConnectionString(page, connStr);
    await clickSaveButton(page);

    // Wait for the item to appear
    const connItem = getConnectionItem(page, dbName);
    await expect(connItem).toBeVisible();

    // Initially disconnected — status should show disconnected
    const disconnectedStatus = connItem.locator("span.sidebar-item-status--disconnected");
    await expect(disconnectedStatus).toBeVisible();

    // Click the connection item to connect
    await connItem.click();

    // After clicking, the status should change to connected
    // (or a spinner during connecting, then connected)
    // Wait for connected status to appear
    await expect(connItem.locator("span.sidebar-item-status--connected")).toBeVisible({ timeout: 10000 });

    // The item should be marked active (border accent)
    await expect(connItem).toHaveClass(/sidebar-item-active/);

    // Click again to disconnect (toggle behavior)
    await connItem.click();
    await expect(disconnectedStatus).toBeVisible();
  });

  // --------------------------------------------------------------------------
  // Test: should disconnect from a database
  // --------------------------------------------------------------------------
  test("should disconnect from a database", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    const dbName = "Disconnect Test DB";
    const connStr = ":memory:";

    // Add and connect the database
    await clickAddButton(page);
    await selectSqliteDbType(page);
    await fillConnectionName(page, dbName);
    await fillConnectionString(page, connStr);
    await clickSaveButton(page);

    const connItem = getConnectionItem(page, dbName);
    await expect(connItem).toBeVisible();

    // Connect
    await connItem.click();
    await expect(connItem.locator("span.sidebar-item-status--connected")).toBeVisible({ timeout: 10000 });

    // Disconnect by clicking again
    await connItem.click();

    // Should return to disconnected state
    await expect(connItem.locator("span.sidebar-item-status--disconnected")).toBeVisible();
    await expect(connItem).not.toHaveClass(/sidebar-item-active/);
  });

  // --------------------------------------------------------------------------
  // Test: should delete a database
  // --------------------------------------------------------------------------
  test("should delete a database", async ({ page }) => {
    await page.goto("/");
    await waitForSidebar(page);

    const dbName = "Delete Me DB";
    const connStr = ":memory:";

    // Setup: add a database
    await clickAddButton(page);
    await selectSqliteDbType(page);
    await fillConnectionName(page, dbName);
    await fillConnectionString(page, connStr);
    await clickSaveButton(page);

    // Confirm it exists
    const connItem = getConnectionItem(page, dbName);
    await expect(connItem).toBeVisible();

    // Handle the confirm dialog for deletion
    let dialogAccepted = false;
    page.on("dialog", (dialog) => {
      expect(dialog.type()).toBe("confirm");
      expect(dialog.message()).toContain(dbName);
      dialog.accept();
      dialogAccepted = true;
    });

    // Click delete button
    const deleteBtn = page.locator(`button[aria-label="Delete ${dbName}"]`);
    await deleteBtn.click();

    // Dialog should have been accepted
    expect(dialogAccepted).toBe(true);

    // The connection item should be removed from the list
    await expect(connItem).not.toBeVisible({ timeout: 5000 });

    // Empty state should appear if no connections remain
    await expect(page.locator("div.sidebar-empty")).toBeVisible();
  });
});
