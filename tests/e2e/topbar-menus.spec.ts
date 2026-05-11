import { test, expect } from '@playwright/test';

test.describe('TopBar Menus (D-01, D-03)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // --- Menu visibility tests ---

  test('should display File menu', async ({ page }) => {
    const fileMenu = page.locator('button.header-menu-trigger', { hasText: 'File' });
    await expect(fileMenu).toBeVisible();
  });

  test('should display View menu', async ({ page }) => {
    const viewMenu = page.locator('button.header-menu-trigger', { hasText: 'View' });
    await expect(viewMenu).toBeVisible();
  });

  test('should display Help menu', async ({ page }) => {
    const helpMenu = page.locator('button.header-menu-trigger', { hasText: 'Help' });
    await expect(helpMenu).toBeVisible();
  });

  // --- Dropdown opening tests ---

  test('should open File dropdown menu', async ({ page }) => {
    const fileMenu = page.locator('button.header-menu-trigger', { hasText: 'File' });
    await fileMenu.click();

    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Check File menu items
    await expect(page.locator('.header-menu-item-label', { hasText: 'New Connection' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Import' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Export' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Settings' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Exit' })).toBeVisible();
  });

  test('should open View dropdown menu', async ({ page }) => {
    const viewMenu = page.locator('button.header-menu-trigger', { hasText: 'View' });
    await viewMenu.click();

    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Check View menu items
    await expect(page.locator('.header-menu-item-label', { hasText: 'Toggle Sidebar' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Zoom In' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Zoom Out' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Reset Zoom' })).toBeVisible();
  });

  test('should open Help dropdown menu', async ({ page }) => {
    const helpMenu = page.locator('button.header-menu-trigger', { hasText: 'Help' });
    await helpMenu.click();

    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Check Help menu items
    await expect(page.locator('.header-menu-item-label', { hasText: 'Documentation' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'Keyboard Shortcuts' })).toBeVisible();
    await expect(page.locator('.header-menu-item-label', { hasText: 'About MagicDB' })).toBeVisible();
  });

  // --- Menu dismiss tests ---

  test('should close menu when clicking outside', async ({ page }) => {
    // Open File menu
    const fileMenu = page.locator('button.header-menu-trigger', { hasText: 'File' });
    await fileMenu.click();

    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Click outside (on the app title area)
    await page.locator('span', { hasText: 'MagicDB' }).click();

    // Dropdown should be closed
    await expect(dropdown).not.toBeVisible();
  });

  // --- Keyboard shortcut tests ---

  test('should open File menu with Alt+F', async ({ page }) => {
    await page.keyboard.press('Alt+F');

    const dropdown = page.locator('.header-menu-content');
    await expect(dropdown).toBeVisible();

    // Verify File menu is open
    await expect(page.locator('.header-menu-item-label', { hasText: 'New Connection' })).toBeVisible();
  });
});
