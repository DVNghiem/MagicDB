import { test, expect } from '@playwright/test';

/**
 * E2E Test: MagicChat Panel Width Verification
 *
 * Tests D-01, D-03, D-04, D-05
 *
 * Bug F-003: MagicChat renders at flexGrow: 5.814 (~645px, ~85% width)
 *           instead of flexGrow: 1 (50%).
 *
 * Desired state: Both QueryWorkspace and MagicChat panels should be
 *                equal width — each 50% of the combined workspace.
 *
 * This test will FAIL against the current broken state.
 * After the fix is applied, this test should PASS.
 */
test('MagicChat panel should be exactly 50% width of QueryWorkspace', async ({ page }) => {
  await page.goto('/');

  // Locate the panels
  const queryEditor = page.locator('#query-editor');
  const magicChat = page.locator('#magic-chat');

  // Wait for panels to render
  await queryEditor.waitFor({ state: 'visible' });
  await magicChat.waitFor({ state: 'visible' });

  // Get bounding boxes for pixel-accurate measurements
  const queryBox = await queryEditor.boundingBox();
  const chatBox = await magicChat.boundingBox();

  // Validate panels are rendered with non-zero width
  expect(queryBox.width).toBeGreaterThan(0);
  expect(chatBox.width).toBeGreaterThan(0);

  // D-05: Key assertion — both panels should be equal width (each 50%)
  // Using ratio: chatWidth / queryWidth should be ~1.0 (within ±0.15 tolerance)
  const widthRatio = chatBox.width / queryBox.width;

  // Both panels should be roughly equal width (50/50 split)
  expect(widthRatio).toBeGreaterThan(0.85);  // Not dramatically smaller
  expect(widthRatio).toBeLessThan(1.15);    // Not dramatically larger

  // D-03: Verify no panel is dramatically oversized
  // MagicChat should NOT be 85% — log actual values for debugging
  const combinedPanelsWidth = queryBox.width + chatBox.width;
  const actualPercentage = (chatBox.width / combinedPanelsWidth) * 100;
  console.log(`[DEBUG] MagicChat width: ${chatBox.width}px (${actualPercentage.toFixed(1)}% of combined panels)`);
  console.log(`[DEBUG] QueryEditor width: ${queryBox.width}px`);
  console.log(`[DEBUG] Ratio (chat/query): ${widthRatio.toFixed(3)}`);

  // D-01: Sanity check — ratio should NOT be ~1.7 (the bug value with flexGrow: 5.814)
  expect(widthRatio).toBeLessThan(1.5);
});
