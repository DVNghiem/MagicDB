import { test, expect } from '@playwright/test';

test.describe('Panel Resize (D-01, D-03)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display resize handle between panels', async ({ page }) => {
    const separator = page.locator('[data-separator]');
    await expect(separator).toBeVisible();
  });

  test('should resize panels by dragging handle', async ({ page }) => {
    // Get initial widths of both panels
    const queryEditor = page.locator('#query-editor');
    const magicChat = page.locator('#magic-chat');

    const initialQueryWidth = await queryEditor.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );
    const initialChatWidth = await magicChat.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );

    // Get the separator and its bounding box
    const separator = page.locator('[data-separator]');
    const separatorBox = await separator.boundingBox();
    expect(separatorBox).not.toBeNull();

    // Drag separator 100px to the right ( QueryWorkspace shrinks, MagicChat expands)
    const targetX = separatorBox!.x + 100;
    const targetY = separatorBox!.y + separatorBox!.height / 2;

    await page.mouse.move(separatorBox!.x + separatorBox!.width / 2, targetY);
    await page.mouse.down();
    await page.mouse.move(targetX, targetY);
    await page.mouse.up();

    // Allow time for DOM to update
    await page.waitForTimeout(100);

    // Verify widths changed
    const newQueryWidth = await queryEditor.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );
    const newChatWidth = await magicChat.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );

    // QueryWorkspace should be narrower, MagicChat should be wider
    expect(newQueryWidth).toBeLessThan(initialQueryWidth);
    expect(newChatWidth).toBeGreaterThan(initialChatWidth);
  });

  test('should maintain minimum panel sizes', async ({ page }) => {
    const queryEditor = page.locator('#query-editor');
    const magicChat = page.locator('#magic-chat');
    const separator = page.locator('[data-separator]');

    const separatorBox = await separator.boundingBox();
    expect(separatorBox).not.toBeNull();

    // Get initial widths
    const initialQueryWidth = await queryEditor.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );
    const initialChatWidth = await magicChat.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );

    // Attempt to drag separator far to the left (trying to collapse QueryWorkspace)
    const farLeftX = 50;
    const targetY = separatorBox!.y + separatorBox!.height / 2;

    await page.mouse.move(separatorBox!.x + separatorBox!.width / 2, targetY);
    await page.mouse.down();
    await page.mouse.move(farLeftX, targetY);
    await page.mouse.up();

    await page.waitForTimeout(100);

    // Verify QueryWorkspace still has a minimum width (didn't collapse to 0)
    const finalQueryWidth = await queryEditor.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );
    const finalChatWidth = await magicChat.evaluate(
      (el) => parseFloat(getComputedStyle(el).width)
    );

    // Both panels should retain minimum widths
    expect(finalQueryWidth).toBeGreaterThan(0);
    expect(finalChatWidth).toBeGreaterThan(0);

    // Neither panel should have grown beyond initial size by more than 2px (prevents runaway)
    expect(finalQueryWidth).toBeLessThanOrEqual(initialQueryWidth + 2);
    expect(finalChatWidth).toBeLessThanOrEqual(initialChatWidth + 2);
  });
});
