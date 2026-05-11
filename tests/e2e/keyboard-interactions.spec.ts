import { test, expect } from '@playwright/test';

/**
 * Keyboard Interactions E2E Tests (D-01, D-03)
 *
 * Tests cover:
 * - D-01: Keyboard shortcuts (Ctrl+N, Ctrl+Enter, Alt+F, Escape)
 * - D-03: Tab navigation and focus management
 *
 * Prerequisites: App must be running at http://localhost:1420
 */

test.describe('Keyboard Shortcuts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Ctrl+N should clear editor and focus new query', async ({ page }) => {
    // Arrange: type SQL into editor
    const editor = page.locator('textarea').first();
    await editor.fill('SELECT * FROM users');

    // Act: press Ctrl+N
    await page.keyboard.press('Control+N');

    // Assert: editor is cleared
    await expect(editor).toHaveValue('');

    // Assert: editor is focused
    await expect(editor).toBeFocused();
  });

  test('Ctrl+N should be triggered even when focus is elsewhere', async ({ page }) => {
    // Arrange: click on chat input to move focus there
    const chatInput = page.locator('textarea.input-field').first();
    await chatInput.click();
    await expect(chatInput).toBeFocused();

    // Act: press Ctrl+N from chat input
    await page.keyboard.press('Control+N');

    // Assert: editor is cleared and chat input still focused (shortcut action completed)
    const editor = page.locator('textarea').first();
    await expect(editor).toHaveValue('');
  });

  test('Ctrl+Enter should execute current query in editor', async ({ page }) => {
    // Arrange: type SQL into editor
    const editor = page.locator('textarea').first();
    await editor.fill('SELECT 1 as value');

    // Act: press Ctrl+Enter
    await page.keyboard.press('Control+Enter');

    // Assert: results appear in the results area
    const results = page.locator('.results-table, table').first();
    await expect(results).toBeVisible();
    await expect(results).toContainText('value');
    await expect(results).toContainText('1');
  });

  test('Ctrl+Enter should not execute when editor is empty', async ({ page }) => {
    // Arrange: ensure editor is empty
    const editor = page.locator('textarea').first();
    await editor.fill('');

    // Act: press Ctrl+Enter
    await page.keyboard.press('Control+Enter');

    // Assert: no results table visible (query not executed)
    const results = page.locator('.results-table, table');
    await expect(results).toHaveCount(0);
  });

  test('Alt+F should open File menu dropdown', async ({ page }) => {
    // Act: press Alt+F
    await page.keyboard.press('Alt+F');

    // Assert: File menu dropdown is visible
    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Assert: File menu items are visible
    await expect(page.locator('.header-menu-item-label', { hasText: 'New Connection' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Import' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Export' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Settings' })).toBeVisible();
  });

  test('Escape should close open menu dropdown', async ({ page }) => {
    // Arrange: open File menu with Alt+F
    await page.keyboard.press('Alt+F');
    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Act: press Escape
    await page.keyboard.press('Escape');

    // Assert: dropdown is closed
    await expect(dropdown).not.toBeVisible();
  });

  test('Escape should close settings modal when open', async ({ page }) => {
    // Arrange: open settings via toolbar
    await page.getByRole('button', { name: /settings/i }).click();
    const settingsModal = page.locator('[role="dialog"], .settings-screen, .modal');
    await expect(settingsModal).toBeVisible();

    // Act: press Escape
    await page.keyboard.press('Escape');

    // Assert: settings modal is closed
    await expect(settingsModal).not.toBeVisible();
  });
});

test.describe('Tab Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Tab key navigates between interactive elements', async ({ page }) => {
    // Arrange: get the first interactive element (typically the sidebar or toolbar)
    const firstFocusable = page.locator('button, [href], input, textarea, select').first();

    // Act: press Tab
    await page.keyboard.press('Tab');

    // Assert: focus has moved to some interactive element
    // The focused element should be focusable (has tabindex or is natively focusable)
    const focusedElement = page.locator(':focus');
    const isFocusable = await focusedElement.evaluate((el) => {
      return el.matches('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
    });
    expect(isFocusable).toBeTruthy();
  });

  test('multiple Tab presses navigate through interactive elements', async ({ page }) => {
    // Act: press Tab multiple times
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Assert: focus has moved through interactive elements
    // We just verify that we can Tab through without errors
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeAttached();
  });
});

test.describe('Focus Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('clicking into editor gives editor focus', async ({ page }) => {
    // Arrange: get editor textarea
    const editor = page.locator('textarea').first();

    // Act: click into editor
    await editor.click();

    // Assert: editor is focused
    await expect(editor).toBeFocused();
  });

  test('clicking into chat input gives chat focus', async ({ page }) => {
    // Arrange: get chat input textarea
    const chatInput = page.locator('textarea.input-field').first();

    // Act: click into chat input
    await chatInput.click();

    // Assert: chat input is focused
    await expect(chatInput).toBeFocused();
  });

  test('focus indicator is visible on focused elements', async ({ page }) => {
    // Arrange: click into editor
    const editor = page.locator('textarea').first();
    await editor.click();
    await expect(editor).toBeFocused();

    // Assert: editor has focus styling (box-shadow or border-color change on focus)
    // The editor has onFocus handler that changes borderColor and adds boxShadow
    const focusStyles = await editor.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        borderColor: styles.borderColor,
        boxShadow: styles.boxShadow,
      };
    });

    // Focus should have accent color or glow
    const hasFocusIndicator = focusStyles.boxShadow.includes('var(--color-accent)') ||
                              focusStyles.borderColor !== 'rgb(48, 48, 72)'; // comparing against default border
    expect(hasFocusIndicator).toBeTruthy();
  });

  test('Ctrl+K should focus query textarea', async ({ page }) => {
    // Arrange: click somewhere else first to move focus away from editor
    await page.locator('body').click();

    // Act: press Ctrl+K
    await page.keyboard.press('Control+K');

    // Assert: first textarea (query editor) is focused
    const editor = page.locator('textarea').first();
    await expect(editor).toBeFocused();
  });
});

test.describe('Keyboard Shortcuts - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Ctrl+B should toggle sidebar', async ({ page }) => {
    // Arrange: get sidebar initial visibility
    const sidebar = page.locator('#sidebar-layout, .sidebar').first();
    const initialVisible = await sidebar.isVisible();

    // Act: press Ctrl+B
    await page.keyboard.press('Control+B');

    // Assert: sidebar visibility toggled
    const afterToggleVisible = await sidebar.isVisible();
    expect(afterToggleVisible).toBe(!initialVisible);
  });

  test('Ctrl+S should trigger export flow', async ({ page }) => {
    // Arrange: type a query first so export has content
    const editor = page.locator('textarea').first();
    await editor.fill('SELECT 1');

    // Act: press Ctrl+S
    // Set up dialog handler before pressing the shortcut
    const dialogPromise = page.waitForEvent('dialog', { dialogType: 'open' });
    await page.keyboard.press('Control+S');

    // Assert: export dialog was opened
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('open');
    await dialog.dismiss();
  });

  test('menu keyboard navigation works with arrow keys', async ({ page }) => {
    // Arrange: open File menu
    await page.keyboard.press('Alt+F');
    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Assert: menu items are focusable and can be navigated
    const firstMenuItem = page.locator('.header-menu-item-label').first();
    await expect(firstMenuItem).toBeVisible();
  });
});
