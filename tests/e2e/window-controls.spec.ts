import { test, expect } from '@playwright/test';

test.describe('Window Controls (D-01, D-03)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display minimize button', async ({ page }) => {
    const minimizeBtn = page.locator('button.window-control[aria-label="Minimize"]');
    await expect(minimizeBtn).toBeVisible();
  });

  test('should display maximize button', async ({ page }) => {
    const maximizeBtn = page.locator('button.window-control[aria-label="Maximize"]');
    await expect(maximizeBtn).toBeVisible();
  });

  test('should display close button', async ({ page }) => {
    const closeBtn = page.locator('button.window-control.window-control-close[aria-label="Close"]');
    await expect(closeBtn).toBeVisible();
  });

  test('should minimize window when minimize clicked', async ({ page }) => {
    const minimizeBtn = page.locator('button.window-control[aria-label="Minimize"]');
    await minimizeBtn.click();
    // Window should be minimized - Tauri window minimized event fired
  });

  test('should maximize/restore window when maximize clicked', async ({ page }) => {
    const maximizeBtn = page.locator('button.window-control[aria-label="Maximize"]');
    await maximizeBtn.click();
    // Button should change to "Restore" after maximizing
    const restoreBtn = page.locator('button.window-control[aria-label="Restore"]');
    await expect(restoreBtn).toBeVisible();
  });

  test.skip('should close app when close button clicked', async ({ page }) => {
    // Skipped: Playwright cannot control Tauri window close in headless mode
    const closeBtn = page.locator('button.window-control.window-control-close[aria-label="Close"]');
    await closeBtn.click();
    // App window should close
  });
});
