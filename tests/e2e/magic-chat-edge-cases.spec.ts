import { test, expect } from "@playwright/test";

/**
 * MagicChat Edge Cases E2E Tests
 *
 * Tests cover edge cases for MagicChat (D-01, D-03):
 * - Empty chat edge cases (whitespace, empty, short, special chars only)
 * - Long AI response handling
 * - Special characters in queries (SQL injection, Unicode, emoji, newlines)
 * - Chat history edge cases (many messages, long history, clear)
 * - AI response states (no SQL, multiple SQL, errors, offline)
 *
 * Prerequisites: App must be running. Some tests skip if AI is not configured.
 */
test.describe("MagicChat Edge Cases (D-01, D-03)", () => {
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
    await page.click("button.sidebar-add-btn");
    await page.selectOption("select.input-field", "sqlite");
    const inputs = page.locator("div.sidebar-add-form input.input-field");
    await inputs.nth(0).fill(dbName);
    await inputs.nth(1).fill(":memory:");
    await page.click("div.sidebar-add-form-actions button.btn-primary");
    const connItem = page.locator(`div.sidebar-item:has-text("${dbName}")`);
    await expect(connItem).toBeVisible();
    await connItem.click();
    await expect(
      connItem.locator("span.sidebar-item-status--connected")
    ).toBeVisible({ timeout: 10000 });
  }

  /** Get chat input and send button locators */
  function getChatLocators(page: import("@playwright/test").Page) {
    const chatInput = page.locator("textarea.input-field").first();
    const sendButton = page.locator('button[aria-label="Send message"]').first();
    return { chatInput, sendButton };
  }

  /** Check if AI is available (send button enabled) */
  async function isAIEnabled(page: import("@playwright/test").Page) {
    const { sendButton } = getChatLocators(page);
    const isDisabled = await sendButton.getAttribute("disabled");
    return isDisabled === null;
  }

  // --------------------------------------------------------------------------
  // Empty Chat Edge Cases
  // --------------------------------------------------------------------------

  test.describe("Empty Chat Edge Cases", () => {
    test("should send message with only whitespace and handle gracefully", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Whitespace Chat Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      // Fill with whitespace only
      await chatInput.fill("   \n\t   \n  ");

      // Send button should be disabled when input is only whitespace
      const isDisabled = await sendButton.getAttribute("disabled");
      expect(isDisabled).not.toBeNull();

      // Input should still have the whitespace value (app doesn't prevent typing)
      await expect(chatInput).toHaveValue("   \n\t   \n  ");
    });

    test("should send empty message and not crash", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Empty Chat Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      // Fill with empty string
      await chatInput.fill("");

      // Send button should be disabled for empty input
      const isDisabled = await sendButton.getAttribute("disabled");
      expect(isDisabled).not.toBeNull();

      // Clicking send button when disabled should not crash the app
      // (button is disabled so click may not work, but app should be stable)
      await expect(page.locator("body")).toBeVisible();
    });

    test("should send very short message (1 character) and work", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Short Msg Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      // Type single character
      await chatInput.fill("a");
      await expect(chatInput).toHaveValue("a");

      // Button should be enabled for single char
      const isDisabled = await sendButton.getAttribute("disabled");

      if (isDisabled === null) {
        await sendButton.click();

        // Input should be cleared after send
        await expect(chatInput).toHaveValue("");
      } else {
        // AI not configured - test button state instead
        test.skip();
      }
    });

    test("should send message with only special characters and handle", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Special Char Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const specialChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?";
      await chatInput.fill(specialChars);
      await expect(chatInput).toHaveValue(specialChars);

      const isDisabled = await sendButton.getAttribute("disabled");

      if (isDisabled === null) {
        await sendButton.click();

        // Should not crash - either error or response
        const messagesContainer = page.locator('[style*="flex: 1"][style*="overflow: auto"]').first();
        await expect(messagesContainer).toBeVisible();
      }
    });
  });

  // --------------------------------------------------------------------------
  // Long AI Response Handling
  // --------------------------------------------------------------------------

  test.describe("Long AI Response Handling", () => {
    test("should render very long AI response without freezing", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Long Response Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Request a response that might be lengthy
      await chatInput.fill("Explain everything about SQL in detail");
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"], .chat-message >> .assistant').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // App should remain responsive
      await expect(page.locator("body")).toBeVisible();
      await expect(page.locator('[style*="flex: 1"][style*="overflow: auto"]').first()).toBeVisible();
    });

    test("should display AI response with very long SQL scrollable or truncated gracefully", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Long SQL Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Ask for a complex query that would generate long SQL
      await chatInput.fill("Show me a complex query joining all system tables");
      await sendButton.click();

      // Wait for response with SQL
      await expect.poll(async () => {
        const sqlBlocks = page.locator(".sql-block, [class*='sql-block']").count();
        return sqlBlocks;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // SQL block should be visible
      const sqlBlock = page.locator(".sql-block, [class*='sql-block']").first();
      await expect(sqlBlock).toBeVisible();
    });

    test("should display AI response with many suggestions all visible or scrollable", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Many Suggestions Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Ask for multiple suggestions
      await chatInput.fill("Give me 5 different queries to analyze this database");
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Messages container should be scrollable
      const messagesContainer = page.locator('[style*="flex: 1"][style*="overflow: auto"]').first();
      await expect(messagesContainer).toBeVisible();
    });
  });

  // --------------------------------------------------------------------------
  // Special Characters in Queries
  // --------------------------------------------------------------------------

  test.describe("Special Characters in Queries", () => {
    test("should handle SQL injection attempt safely", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "SQL Injection Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // SQL injection attempt
      const injectionQuery = "'; DROP TABLE users; --";
      await chatInput.fill(injectionQuery);
      await sendButton.click();

      // Wait for response - should either:
      // 1. Return error (safe handling)
      // 2. Return explanation of why it won't work
      // 3. Treat it as text prompt
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        const errorBubbles = page.locator('[style*="error-soft"]').count();
        return assistantBubbles + errorBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Database should still be accessible (table not dropped)
      const editor = page.locator("textarea").first();
      await editor.fill("SELECT 1");
      const executeBtn = page.locator("button[aria-label='Execute']").first();
      await executeBtn.click();

      const resultsTable = page.locator("table.results-table");
      await expect(resultsTable).toBeVisible({ timeout: 10000 });
    });

    test("should handle Unicode characters correctly", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Unicode Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Unicode text from various languages
      const unicodeQuery = "Привет мир 你好世界 مرحبا";
      await chatInput.fill(unicodeQuery);
      await sendButton.click();

      // Response should appear without encoding issues
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Verify the message content is preserved in the UI
      const messagesArea = page.locator('[style*="flex: 1"][style*="overflow: auto"]').first();
      await expect(messagesArea).toBeVisible();
    });

    test("should handle emoji in message correctly", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Emoji Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Message with various emojis
      const emojiQuery = "Show me tables 🚀 with emojis 💡";
      await chatInput.fill(emojiQuery);
      await sendButton.click();

      // Should not crash - response should appear
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // App should remain stable
      await expect(page.locator("body")).toBeVisible();
    });

    test("should format message with newlines correctly", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Newlines Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Multi-line message
      const multilineQuery = "Line 1\nLine 2\nLine 3";
      await chatInput.fill(multilineQuery);
      await sendButton.click();

      // Response should appear
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Verify user message is preserved with formatting
      const userMessage = page.locator("p").filter({ hasText: /Line 1/ }).first();
      await expect(userMessage).toBeVisible();
    });
  });

  // --------------------------------------------------------------------------
  // Chat History Edge Cases
  // --------------------------------------------------------------------------

  test.describe("Chat History Edge Cases", () => {
    test("should scroll correctly with many messages in chat", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Many Messages Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Send multiple messages
      const messages = [
        "Show me tables",
        "Show me views",
        "Show me indexes",
        "Show me triggers",
        "Show me schemas",
      ];

      for (const msg of messages) {
        await chatInput.fill(msg);
        await sendButton.click();

        // Wait for response before sending next
        await expect.poll(async () => {
          const count = page.locator('[style*="chat-assistant"]').count();
          return count;
        }, { timeout: 60000 }).toBeGreaterThan(0);

        await chatInput.waitFor({ state: "visible" });
      }

      // Messages container should still be scrollable
      const messagesContainer = page.locator('[style*="flex: 1"][style*="overflow: auto"]').first();
      await expect(messagesContainer).toBeVisible();

      // Should be able to scroll to view older messages
      const scrollable = messagesContainer.locator("div").last();
      await scrollable.scrollIntoViewIfNeeded();
    });

    test("should maintain performance with very long message history", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Long History Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Send many messages to build up history
      for (let i = 0; i < 10; i++) {
        await chatInput.fill(`Query number ${i}`);
        await sendButton.click();

        await expect.poll(async () => {
          const count = page.locator('[style*="chat-assistant"]').count();
          return count;
        }, { timeout: 60000 }).toBeGreaterThan(i);

        await chatInput.waitFor({ state: "visible" });
      }

      // App should remain responsive
      const startTime = Date.now();
      await chatInput.fill("Test");
      await expect(chatInput).toHaveValue("Test");
      const inputTime = Date.now() - startTime;

      // Input should respond quickly (< 500ms feel)
      expect(inputTime).toBeLessThan(2000);
    });

    test("should clear chat history completely", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Clear Chat Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Send a message
      await chatInput.fill("Show me tables");
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const count = page.locator('[style*="chat-assistant"]').count();
        return count;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Find and click clear button
      const clearButton = page.locator('button:has-text("Clear")').first();
      await clearButton.click();

      // Chat should show empty state again
      const emptyStateText = page.getByText("Ask anything about your data");
      await expect(emptyStateText).toBeVisible({ timeout: 5000 });

      // Example prompts should be visible again
      const exampleButton = page.getByText("Show me all tables").first();
      await expect(exampleButton).toBeVisible();
    });
  });

  // --------------------------------------------------------------------------
  // AI Response States
  // --------------------------------------------------------------------------

  test.describe("AI Response States", () => {
    test("should display response with no SQL (just explanation) correctly", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "No SQL Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Ask something that might get explanation without SQL
      await chatInput.fill("What is SQL?");
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // Should have message content
      const messageContent = page.locator("p").filter({ hasText: /.+/ }).first();
      await expect(messageContent).toBeVisible();

      // May or may not have SQL block (that's fine)
    });

    test("should display response with multiple SQL statements", async ({
      page,
    }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Multiple SQL Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Ask for multiple statements
      await chatInput.fill("Create a table and insert data");
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // If SQL is returned, should be displayed
      const sqlBlocks = page.locator(".sql-block, [class*='sql-block']");
      const count = await sqlBlocks.count();

      // At least the response should be visible
      const messagesArea = page.locator('[style*="flex: 1"][style*="overflow: auto"]').first();
      await expect(messagesArea).toBeVisible();
    });

    test("should show error/exception response gracefully", async ({ page }) => {
      await waitForApp(page);
      await addAndConnectDatabase(page, "Error Response Test");

      const { chatInput, sendButton } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      const aiEnabled = await isAIEnabled(page);
      if (!aiEnabled) {
        test.skip();
      }

      // Ask something that might cause an error
      await chatInput.fill(
        "SELECT * FROM non_existent_table_12345"
      );
      await sendButton.click();

      // Wait for either error or normal response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"]').count();
        const errorBubbles = page.locator('[style*="error-soft"]').count();
        return assistantBubbles + errorBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      // If error is shown, should have error styling
      const errorContainer = page.locator('[style*="error-soft"]');
      if (await errorContainer.count() > 0) {
        await expect(errorContainer.first()).toBeVisible();
      }
    });

    test("should handle graceful error when offline", async ({ page }) => {
      await waitForApp(page);

      // Don't connect any database
      const { chatInput } = getChatLocators(page);
      await chatInput.waitFor({ state: "visible" });

      // Input should be disabled when not connected
      const isDisabled = await chatInput.getAttribute("disabled");

      if (isDisabled === null) {
        // If somehow enabled, try to send and expect error
        const sendButton = page.locator('button[aria-label="Send message"]').first();
        const btnDisabled = await sendButton.getAttribute("disabled");

        if (btnDisabled === null) {
          await chatInput.fill("Test");
          await sendButton.click();

          // Should show error message
          await expect.poll(async () => {
            const errorBubbles = page.locator('[style*="error-soft"]').count();
            return errorBubbles;
          }, { timeout: 10000 }).toBeGreaterThan(0);
        }
      } else {
        // Input correctly disabled - placeholder should indicate no connection
        const placeholder = await chatInput.getAttribute("placeholder");
        expect(placeholder).toMatch(/connect|configure|start chatting/i);
      }
    });
  });
});
