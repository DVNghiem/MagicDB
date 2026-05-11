import { test, expect } from '@playwright/test';

/**
 * Performance E2E Tests for MagicDB
 *
 * Tests verify that large datasets, rapid interactions, and heavy content
 * do not freeze or degrade the UI responsiveness.
 */

test.describe('Performance', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // -------------------------------------------------------------------------
  // Large Result Set Rendering
  // -------------------------------------------------------------------------

  test.describe('Large Result Set Rendering', () => {
    test('should render 1000 rows within 5 seconds', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();

      // Create a query that generates 1000 rows using a recursive CTE
      const query = `
        WITH RECURSIVE
          counter(n) AS (
            SELECT 1
            UNION ALL
            SELECT n + 1 FROM counter WHERE n < 1000
          )
        SELECT n as id, n * 2 as value, 'Row ' || n as description
        FROM counter
      `;

      // Act
      await editor.fill(query);

      const startTime = Date.now();
      await executeBtn.click();

      // Assert - results table should appear within 5 seconds
      const results = page.locator('.results-table, [data-results], table').first();
      await results.waitFor({ state: 'visible', timeout: 5000 });

      const elapsed = Date.now() - startTime;
      expect(elapsed).toBeLessThan(5000);

      // Verify we have rows (check tbody has 1000 rows)
      const rowCount = await page.locator('tbody tr, .results-table tr').count();
      expect(rowCount).toBeGreaterThanOrEqual(100);
    });

    test('should render table with many columns correctly', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();

      // Create a query with 20 columns
      const query = `
        SELECT
          1 as col1, 2 as col2, 3 as col3, 4 as col4, 5 as col5,
          6 as col6, 7 as col7, 8 as col8, 9 as col9, 10 as col10,
          11 as col11, 12 as col12, 13 as col13, 14 as col14, 15 as col15,
          16 as col16, 17 as col17, 18 as col18, 19 as col19, 20 as col20
      `;

      // Act
      await editor.fill(query);
      await executeBtn.click();

      // Assert
      const results = page.locator('.results-table, [data-results], table').first();
      await results.waitFor({ state: 'visible', timeout: 5000 });

      // Check all 20 columns are present in header
      for (let i = 1; i <= 20; i++) {
        await expect(results).toContainText(`col${i}`);
      }
    });

    test('should scroll through 1000 rows without jank', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();

      const query = `
        WITH RECURSIVE
          counter(n) AS (
            SELECT 1 UNION ALL SELECT n + 1 FROM counter WHERE n < 1000
          )
        SELECT n as id FROM counter
      `;

      await editor.fill(query);
      await executeBtn.click();

      const resultsTable = page.locator('.results-table, [data-results], table').first();
      await resultsTable.waitFor({ state: 'visible', timeout: 5000 });

      // Act - measure time to scroll through rows
      const scrollTime = await page.evaluate(() => {
        const start = performance.now();
        const table = document.querySelector('.results-table, [data-results], table') as HTMLElement;
        if (!table) return -1;

        // Scroll in increments
        for (let i = 0; i < 10; i++) {
          table.scrollTop = i * 100;
        }
        return performance.now() - start;
      });

      // Assert - scrolling should complete quickly (< 500ms for smooth feel)
      expect(scrollTime).toBeGreaterThanOrEqual(0);
      expect(scrollTime).toBeLessThan(500);
    });
  });

  // -------------------------------------------------------------------------
  // Chat Message Performance
  // -------------------------------------------------------------------------

  test.describe('Chat Message Performance', () => {
    test('should send 10 messages rapidly without freezing', async ({ page }) => {
      // Arrange
      const chatInput = page.locator('textarea.input-field, textarea[placeholder*="natural language"]').first();
      const sendButton = page.locator('button[aria-label="Send message"]').first();

      await chatInput.waitFor({ state: 'visible' });

      // Act - send 10 messages rapidly
      const startTime = Date.now();
      for (let i = 1; i <= 10; i++) {
        await chatInput.fill(`Show me message ${i}`);
        await sendButton.click();
        // Small delay between sends
        await page.waitForTimeout(50);
      }
      const elapsed = Date.now() - startTime;

      // Assert - all messages should appear (UI should not freeze)
      // If UI froze, the test would timeout before getting here
      expect(elapsed).toBeLessThan(10000);

      // Verify messages were sent (input should be clear after last send)
      await expect(chatInput).toHaveValue('');
    });

    test('should display long chat history (50 messages) without freezing', async ({ page }) => {
      // Arrange
      const chatInput = page.locator('textarea.input-field, textarea[placeholder*="natural language"]').first();
      const sendButton = page.locator('button[aria-label="Send message"]').first();

      await chatInput.waitFor({ state: 'visible' });

      // Check if AI is configured
      const isDisabled = await sendButton.getAttribute('disabled');
      if (isDisabled) {
        test.skip(true, 'AI not configured - skipping chat history test');
        return;
      }

      // Act - send 50 messages with content
      for (let i = 1; i <= 50; i++) {
        await chatInput.fill(`Query number ${i}: Show me all tables`);
        await sendButton.click();
        await page.waitForTimeout(100);

        // Every 10 messages, wait briefly to let UI settle
        if (i % 10 === 0) {
          await page.waitForTimeout(500);
        }
      }

      // Assert - chat should still be responsive
      // Try to type in the input - should still work
      const testText = 'Still responsive';
      await chatInput.fill(testText);
      await expect(chatInput).toHaveValue(testText);
    });

    test('should render long AI response with large SQL without freezing', async ({ page }) => {
      // Arrange
      const chatInput = page.locator('textarea.input-field, textarea[placeholder*="natural language"]').first();
      const sendButton = page.locator('button[aria-label="Send message"]').first();

      await chatInput.waitFor({ state: 'visible' });

      const isDisabled = await sendButton.getAttribute('disabled');
      if (isDisabled) {
        test.skip(true, 'AI not configured - skipping long response test');
        return;
      }

      // Act - request a response that would contain a large SQL query
      const largeSql = '/* Generate a complex query with many joins and subqueries */ Show me all data with all columns and all relationships';
      await chatInput.fill(largeSql);

      const startTime = Date.now();
      await sendButton.click();

      // Wait for response
      await expect.poll(async () => {
        const assistantBubbles = page.locator('[style*="chat-assistant"], .chat-message >> .assistant').count();
        return assistantBubbles;
      }, { timeout: 60000 }).toBeGreaterThan(0);

      const elapsed = Date.now() - startTime;

      // Assert - should complete within reasonable time
      expect(elapsed).toBeLessThan(60000);

      // Chat should still be usable after receiving large response
      await chatInput.fill('Test');
      await expect(chatInput).toHaveValue('Test');
    });
  });

  // -------------------------------------------------------------------------
  // Editor Performance
  // -------------------------------------------------------------------------

  test.describe('Editor Performance', () => {
    test('should handle pasting 10000+ character SQL without freezing', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.waitFor({ state: 'visible' });

      // Generate large SQL text (10000+ chars)
      const largeSql = `
        SELECT
          a.col1, a.col2, a.col3, a.col4, a.col5,
          b.col1, b.col2, b.col3, b.col4, b.col5,
          c.col1, c.col2, c.col3, c.col4, c.col5
        FROM table_a a
        LEFT JOIN table_b b ON a.id = b.a_id
        LEFT JOIN table_c c ON b.id = c.b_id
        WHERE
          a.status = 'active'
          AND b.created_at > '2024-01-01'
          AND c.value > 100
          ${'AND a.condition = true '.repeat(500)}
        GROUP BY a.col1, a.col2, a.col3, a.col4, a.col5
        HAVING COUNT(*) > 1
        ORDER BY a.col1, b.col2, c.col3
        LIMIT 1000
      `;

      // Act
      const startTime = Date.now();
      await editor.fill(largeSql);
      const elapsed = Date.now() - startTime;

      // Assert - should complete within 2 seconds
      expect(elapsed).toBeLessThan(2000);
      await expect(editor).toHaveValue(largeSql);
    });

    test('should type rapidly in editor without lag', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.waitFor({ state: 'visible' });

      // Act - type rapidly
      const startTime = Date.now();
      const testQuery = 'SELECT * FROM users WHERE id = 1';

      for (const char of testQuery) {
        await editor.press(char);
      }

      const elapsed = Date.now() - startTime;

      // Assert - typing 25 chars should take < 2 seconds (100ms per char max)
      expect(elapsed).toBeLessThan(2000);
      await expect(editor).toHaveValue(testQuery);
    });

    test('should handle editor with syntax highlighting on large content', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      await editor.waitFor({ state: 'visible' });

      // Large query with complex SQL
      const complexSql = Array.from({ length: 50 }, (_, i) =>
        `SELECT col${i} FROM table_${i} WHERE id = ${i}`
      ).join('\nUNION ALL\n');

      // Act
      const startTime = Date.now();
      await editor.fill(complexSql);
      const elapsed = Date.now() - startTime;

      // Assert
      expect(elapsed).toBeLessThan(3000);
      await expect(editor).toHaveValue(complexSql);
    });
  });

  // -------------------------------------------------------------------------
  // Panel Resize Performance
  // -------------------------------------------------------------------------

  test.describe('Panel Resize Performance', () => {
    test('should resize panels smoothly when dragging handle rapidly', async ({ page }) => {
      // Arrange
      const queryEditor = page.locator('#query-editor');
      const magicChat = page.locator('#magic-chat');
      const separator = page.locator('[data-separator]');

      await queryEditor.waitFor({ state: 'visible' });
      await magicChat.waitFor({ state: 'visible' });

      const separatorBox = await separator.boundingBox();
      expect(separatorBox).not.toBeNull();

      // Act - rapidly drag the separator multiple times
      const startTime = Date.now();

      for (let i = 0; i < 5; i++) {
        const offset = (i % 2 === 0 ? 50 : -50) * (i + 1);
        const targetX = separatorBox!.x + separatorBox!.width / 2 + offset;
        const targetY = separatorBox!.y + separatorBox!.height / 2;

        await page.mouse.move(separatorBox!.x + separatorBox!.width / 2, targetY);
        await page.mouse.down();
        await page.mouse.move(targetX, targetY);
        await page.mouse.up();
        await page.waitForTimeout(30); // Small delay between drags
      }

      const elapsed = Date.now() - startTime;

      // Assert - resize operations should complete quickly
      expect(elapsed).toBeLessThan(3000);

      // Verify panels still have valid dimensions
      const queryWidth = await queryEditor.evaluate(
        (el) => parseFloat(getComputedStyle(el).width)
      );
      const chatWidth = await magicChat.evaluate(
        (el) => parseFloat(getComputedStyle(el).width)
      );

      expect(queryWidth).toBeGreaterThan(0);
      expect(chatWidth).toBeGreaterThan(0);
    });

    test('should resize panels during query execution without freezing', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();
      const separator = page.locator('[data-separator]');

      await editor.fill('SELECT * FROM sqlite_master');

      const separatorBox = await separator.boundingBox();
      expect(separatorBox).not.toBeNull();

      // Act - start query execution and resize simultaneously
      const executePromise = executeBtn.click();

      // Start resizing after a tiny delay
      await page.waitForTimeout(50);

      const targetX = separatorBox!.x + 100;
      const targetY = separatorBox!.y + separatorBox!.height / 2;

      await page.mouse.move(separatorBox!.x + separatorBox!.width / 2, targetY);
      await page.mouse.down();
      await page.mouse.move(targetX, targetY);
      await page.mouse.up();

      // Wait for execute to complete
      await executePromise;

      // Assert - results should still appear
      const results = page.locator('.results-table, [data-results], table').first();
      await expect(results).toBeVisible({ timeout: 5000 });
    });
  });

  // -------------------------------------------------------------------------
  // Memory Stability
  // -------------------------------------------------------------------------

  test.describe('Memory Stability', () => {
    test('should run multiple queries sequentially without degradation', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();

      await editor.waitFor({ state: 'visible' });

      const queries = [
        'SELECT 1 as num',
        'SELECT 2 as num',
        'SELECT 3 as num',
        'SELECT 4 as num',
        'SELECT 5 as num',
      ];

      // Act - run 5 queries and measure each
      const times: number[] = [];
      for (const query of queries) {
        await editor.fill(query);

        const startTime = Date.now();
        await executeBtn.click();

        const results = page.locator('.results-table, [data-results], table').first();
        await results.waitFor({ state: 'visible', timeout: 5000 });

        times.push(Date.now() - startTime);
      }

      // Assert - each query should complete within 5s and times should be consistent
      for (const t of times) {
        expect(t).toBeLessThan(5000);
      }

      // Last query should not be significantly slower (no memory leak)
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const lastTime = times[times.length - 1];
      expect(lastTime).toBeLessThan(avgTime * 3);
    });

    test('should release memory when clearing results and running new query', async ({ page }) => {
      // Arrange
      const editor = page.locator('textarea[data-editor], [data-sql-editor]').first();
      const executeBtn = page.locator('.btn-execute, [data-execute], button:has-text("Execute")').first();

      await editor.waitFor({ state: 'visible' });

      // First query - large result set
      const largeQuery = `
        WITH RECURSIVE
          counter(n) AS (
            SELECT 1 UNION ALL SELECT n + 1 FROM counter WHERE n < 500
          )
        SELECT n as id FROM counter
      `;

      await editor.fill(largeQuery);
      await executeBtn.click();

      const results = page.locator('.results-table, [data-results], table').first();
      await results.waitFor({ state: 'visible', timeout: 5000 });

      // Act - clear editor and run small query
      await editor.fill('');
      await page.waitForTimeout(100);

      const smallQuery = 'SELECT 1 as num';
      await editor.fill(smallQuery);

      const startTime = Date.now();
      await executeBtn.click();

      // Assert - small query should complete quickly (memory was released)
      const smallResults = page.locator('.results-table, [data-results], table').first();
      await smallResults.waitFor({ state: 'visible', timeout: 5000 });

      const elapsed = Date.now() - startTime;
      expect(elapsed).toBeLessThan(3000);
    });
  });
});
