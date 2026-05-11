# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: edge-cases.spec.ts >> Edge Cases (D-01, D-03) >> Timeout Handling >> should cancel long-running query when new query is executed
- Location: tests/e2e/edge-cases.spec.ts:426:5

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
  4   |  * E2E Edge Cases Tests for MagicDB (D-01, D-03)
  5   |  *
  6   |  * These tests cover:
  7   |  * - Empty states (no databases, no query results, no chat messages)
  8   |  * - Error states (invalid SQL, failed connections, API key not configured)
  9   |  * - Loading states (query execution, database connection, AI response)
  10  |  * - Timeout handling (long-running queries)
  11  |  *
  12  |  * The app uses Tauri with in-memory SQLite — no special setup needed beyond opening app://localhost.
  13  |  */
  14  | test.describe("Edge Cases (D-01, D-03)", () => {
  15  |   // --------------------------------------------------------------------------
  16  |   // Helpers
  17  |   // --------------------------------------------------------------------------
  18  | 
  19  |   /** Wait for app to be fully loaded */
  20  |   async function waitForApp(page: import("@playwright/test").Page) {
> 21  |     await page.goto("/");
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  22  |     await page.waitForLoadState("networkidle");
  23  |   }
  24  | 
  25  |   /** Add an in-memory SQLite database and connect to it */
  26  |   async function addAndConnectDatabase(
  27  |     page: import("@playwright/test").Page,
  28  |     dbName: string
  29  |   ) {
  30  |     // Click the + button to open add form
  31  |     await page.click("button.sidebar-add-btn");
  32  | 
  33  |     // Select SQLite
  34  |     await page.selectOption("select.input-field", "sqlite");
  35  | 
  36  |     // Fill name and connection string
  37  |     const inputs = page.locator("div.sidebar-add-form input.input-field");
  38  |     await inputs.nth(0).fill(dbName);
  39  |     await inputs.nth(1).fill(":memory:");
  40  | 
  41  |     // Save
  42  |     await page.click("div.sidebar-add-form-actions button.btn-primary");
  43  | 
  44  |     // Wait for the connection item to appear
  45  |     const connItem = page.locator(`div.sidebar-item:has-text("${dbName}")`);
  46  |     await expect(connItem).toBeVisible();
  47  | 
  48  |     // Click to connect
  49  |     await connItem.click();
  50  | 
  51  |     // Wait for connected status
  52  |     await expect(
  53  |       connItem.locator("span.sidebar-item-status--connected")
  54  |     ).toBeVisible({ timeout: 10000 });
  55  |   }
  56  | 
  57  |   // --------------------------------------------------------------------------
  58  |   // Empty States
  59  |   // --------------------------------------------------------------------------
  60  | 
  61  |   test.describe("Empty States", () => {
  62  |     test("should show sidebar empty state when no databases exist", async ({
  63  |       page,
  64  |     }) => {
  65  |       await waitForApp(page);
  66  | 
  67  |       // Empty state should be visible when no connections exist
  68  |       const emptyState = page.locator("div.sidebar-empty");
  69  |       await expect(emptyState).toBeVisible();
  70  | 
  71  |       // Should show "No connections yet" message
  72  |       await expect(emptyState).toContainText("No connections yet");
  73  | 
  74  |       // Should show "Click + to add one" instruction
  75  |       await expect(emptyState).toContainText("Click + to add one");
  76  | 
  77  |       // Should have a + button visible
  78  |       const addBtn = page.locator("button.sidebar-add-btn");
  79  |       await expect(addBtn).toBeVisible();
  80  |     });
  81  | 
  82  |     test("should show query workspace empty state when no query run", async ({
  83  |       page,
  84  |     }) => {
  85  |       await waitForApp(page);
  86  | 
  87  |       // First add and connect a database
  88  |       await addAndConnectDatabase(page, "Empty State Test DB");
  89  | 
  90  |       // SQL editor should be visible
  91  |       const editor = page.locator("textarea").first();
  92  |       await expect(editor).toBeVisible();
  93  | 
  94  |       // Empty state should be shown (not results table)
  95  |       const resultsTable = page.locator("table.results-table");
  96  |       await expect(resultsTable).not.toBeVisible();
  97  | 
  98  |       // Empty state message should be visible with Database icon
  99  |       const emptyStateIcon = page.locator(
  100 |         "div:has-text('Run a query to see results')"
  101 |       );
  102 |       await expect(emptyStateIcon).toBeVisible();
  103 |     });
  104 | 
  105 |     test("should show MagicChat empty state with example prompts", async ({
  106 |       page,
  107 |     }) => {
  108 |       await waitForApp(page);
  109 | 
  110 |       // Chat should show empty state
  111 |       const emptyStateText = page.getByText("Ask anything about your data");
  112 |       await expect(emptyStateText).toBeVisible();
  113 | 
  114 |       // Example prompt buttons should be visible
  115 |       const exampleButton1 = page.getByText("Show me all tables");
  116 |       await expect(exampleButton1.first()).toBeVisible();
  117 | 
  118 |       const exampleButton2 = page.getByText("What databases can I connect to?");
  119 |       await expect(exampleButton2.first()).toBeVisible();
  120 | 
  121 |       const exampleButton3 = page.getByText("Count rows in each table");
```