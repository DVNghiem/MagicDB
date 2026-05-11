# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> ARIA Labels >> should have role="navigation" on sidebar navigation element
- Location: tests/e2e/accessibility.spec.ts:146:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * Accessibility E2E Tests for MagicDB
  5   |  *
  6   |  * Tests cover WCAG 2.1 AA compliance:
  7   |  * - ARIA labels on interactive elements
  8   |  * - Keyboard navigation (Tab, Enter, Space, Arrow keys)
  9   |  * - Focus management (visible focus, modal trapping, return focus on close)
  10  |  * - Screen reader compatibility (semantic HTML, heading hierarchy, live regions)
  11  |  * - Color contrast (WCAG AA minimums)
  12  |  *
  13  |  * Prerequisites: App must be running at app://localhost
  14  |  */
  15  | 
  16  | test.describe('ARIA Labels', () => {
  17  |   test.beforeEach(async ({ page }) => {
> 18  |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  19  |   });
  20  | 
  21  |   test('should have accessible labels on all toolbar buttons', async ({ page }) => {
  22  |     // Arrange: toolbar buttons should have aria-label or visible text
  23  |     const toolbarButtons = page.locator('[role="toolbar"] button');
  24  |     const count = await toolbarButtons.count();
  25  |     expect(count).toBeGreaterThan(0);
  26  | 
  27  |     // Act & Assert: each button should have aria-label
  28  |     for (let i = 0; i < count; i++) {
  29  |       const button = toolbarButtons.nth(i);
  30  |       const ariaLabel = await button.getAttribute('aria-label');
  31  |       const textContent = await button.textContent();
  32  |       const hasAccessibleLabel = ariaLabel !== null || (textContent !== null && textContent.trim().length > 0);
  33  |       expect(hasAccessibleLabel, `Button at index ${i} lacks accessible label`).toBeTruthy();
  34  |     }
  35  |   });
  36  | 
  37  |   test('should have accessible labels on window control buttons', async ({ page }) => {
  38  |     // Arrange
  39  |     const minimizeBtn = page.locator('button[aria-label="Minimize"]');
  40  |     const maximizeBtn = page.locator('button[aria-label="Maximize"], button[aria-label="Restore"]');
  41  |     const closeBtn = page.locator('button[aria-label="Close"]');
  42  | 
  43  |     // Assert
  44  |     await expect(minimizeBtn).toBeVisible();
  45  |     await expect(maximizeBtn).toBeVisible();
  46  |     await expect(closeBtn).toBeVisible();
  47  |   });
  48  | 
  49  |   test('should have accessible labels on sidebar buttons', async ({ page }) => {
  50  |     // Arrange: sidebar add button should have aria-label
  51  |     const addBtn = page.locator('button[aria-label="Add connection"]');
  52  |     await expect(addBtn).toBeVisible();
  53  |     await expect(addBtn).toHaveAttribute('aria-label', 'Add connection');
  54  |   });
  55  | 
  56  |   test('should have accessible labels on sidebar item action buttons', async ({ page }) => {
  57  |     // Arrange: open sidebar add form to see action buttons
  58  |     const addBtn = page.locator('button[aria-label="Add connection"]');
  59  |     await addBtn.click();
  60  | 
  61  |     // Assert: form buttons have aria-labels or visible text
  62  |     const testBtn = page.locator('button:has-text("Test")');
  63  |     const saveBtn = page.locator('button:has-text("Save")');
  64  |     const cancelBtn = page.locator('.sidebar-add-form-actions button').nth(1);
  65  | 
  66  |     await expect(testBtn).toBeVisible();
  67  |     await expect(saveBtn).toBeVisible();
  68  |     await expect(cancelBtn).toBeVisible();
  69  |   });
  70  | 
  71  |   test('should have accessible label on MagicChat send button', async ({ page }) => {
  72  |     // Arrange
  73  |     const sendBtn = page.locator('button[aria-label="Send message"]');
  74  | 
  75  |     // Assert
  76  |     await expect(sendBtn).toBeVisible();
  77  |     await expect(sendBtn).toHaveAttribute('aria-label', 'Send message');
  78  |   });
  79  | 
  80  |   test('should have accessible label on chat Copy SQL button', async ({ page }) => {
  81  |     // Arrange: look for copy button inside chat message bubbles
  82  |     const copyBtn = page.locator('button[aria-label="Copy SQL"]');
  83  | 
  84  |     // Assert: button exists in DOM (may not be visible without messages)
  85  |     await expect(copyBtn.first()).toBeAttached();
  86  |   });
  87  | 
  88  |   test('should have associated labels on form inputs in Settings', async ({ page }) => {
  89  |     // Arrange: open settings
  90  |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  91  |     const settingsModal = page.locator('.settings-card, [role="dialog"]');
  92  |     await expect(settingsModal).toBeVisible();
  93  | 
  94  |     // Assert: all form inputs have associated labels
  95  |     const inputs = page.locator('.settings-card input, .settings-card textarea, .settings-card select');
  96  |     const count = await inputs.count();
  97  |     expect(count).toBeGreaterThan(0);
  98  | 
  99  |     for (let i = 0; i < count; i++) {
  100 |       const input = inputs.nth(i);
  101 |       const tagName = await input.evaluate(el => el.tagName);
  102 |       const id = await input.getAttribute('id');
  103 |       const ariaLabel = await input.getAttribute('aria-label');
  104 |       const ariaLabelledBy = await input.getAttribute('aria-labelledby');
  105 |       const placeholder = await input.getAttribute('placeholder');
  106 | 
  107 |       // Check for explicit association
  108 |       const hasLabel = ariaLabel !== null || ariaLabelledBy !== null || (placeholder !== null && placeholder.length > 0);
  109 | 
  110 |       // For select elements, check if there's a label before it
  111 |       if (tagName === 'SELECT' && !hasLabel) {
  112 |         const labelBefore = await input.evaluate((el) => {
  113 |           const prev = el.previousElementSibling;
  114 |           return prev && (prev.tagName === 'LABEL' || prev.textContent.includes('Provider') || prev.textContent.includes('Database'));
  115 |         });
  116 |         expect(labelBefore || hasLabel, `Select at index ${i} should have an associated label`).toBeTruthy();
  117 |       } else {
  118 |         expect(hasLabel, `Input at index ${i} should have an associated label`).toBeTruthy();
```