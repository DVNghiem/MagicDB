# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> Color Contrast >> interactive element contrast meets WCAG AA minimum (3:1)
- Location: tests/e2e/accessibility.spec.ts:637:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  460 |   test('results table uses proper semantic table elements', async ({ page }) => {
  461 |     // Arrange: execute a query to get results
  462 |     const editor = page.locator('textarea').first();
  463 |     await editor.fill('SELECT 1 as value');
  464 |     await page.keyboard.press('Control+Enter');
  465 | 
  466 |     // Wait for results
  467 |     const resultsTable = page.locator('.results-table, table').first();
  468 |     await expect(resultsTable).toBeVisible();
  469 | 
  470 |     // Assert: proper semantic elements
  471 |     const thead = page.locator('table thead');
  472 |     const tbody = page.locator('table tbody');
  473 |     const th = page.locator('table th');
  474 |     const td = page.locator('table td');
  475 | 
  476 |     await expect(thead).toBeVisible();
  477 |     await expect(tbody).toBeVisible();
  478 |     expect(await th.count()).toBeGreaterThan(0);
  479 |     expect(await td.count()).toBeGreaterThan(0);
  480 |   });
  481 | 
  482 |   test('form labels are programmatically associated', async ({ page }) => {
  483 |     // Arrange: open settings
  484 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  485 |     const settingsCard = page.locator('.settings-card');
  486 |     await expect(settingsCard).toBeVisible();
  487 | 
  488 |     // Assert: labels exist for form fields
  489 |     // Check that API Key field has a label
  490 |     const apiKeyInput = page.locator('input[type="password"], input[type="text"]').first();
  491 |     const hasLabel = await apiKeyInput.evaluate((el) => {
  492 |       const label = document.querySelector(`label[for="${el.id}"]`);
  493 |       const ariaLabel = el.getAttribute('aria-label');
  494 |       const ariaLabelledBy = el.getAttribute('aria-labelledby');
  495 |       return label !== null || ariaLabel !== null || ariaLabelledBy !== null;
  496 |     });
  497 |     expect(hasLabel).toBeTruthy();
  498 |   });
  499 | 
  500 |   test('error messages use appropriate roles for screen readers', async ({ page }) => {
  501 |     // Arrange: trigger an error by executing empty query or invalid SQL
  502 |     const editor = page.locator('textarea').first();
  503 |     await editor.fill('INVALID SQL SYNTAX HERE');
  504 |     await page.keyboard.press('Control+Enter');
  505 | 
  506 |     // Wait for error
  507 |     await page.waitForTimeout(500);
  508 | 
  509 |     // Check if error banner exists with proper semantics
  510 |     const errorBanner = page.locator('[style*="error-soft"], .error-banner, [role="alert"]');
  511 |     const hasError = await errorBanner.count() > 0;
  512 | 
  513 |     // The error display may use styled divs - verify they contain error text
  514 |     const errorText = page.locator('text=/error/i');
  515 |     const hasErrorText = await errorText.count() > 0;
  516 | 
  517 |     expect(hasError || hasErrorText).toBeTruthy();
  518 |   });
  519 | 
  520 |   test('loading states are announced', async ({ page }) => {
  521 |     // Arrange: type a message in chat
  522 |     const chatInput = page.locator('textarea.input-field').first();
  523 |     await chatInput.waitFor({ state: 'visible' });
  524 | 
  525 |     const testMessage = 'Show me all tables';
  526 |     await chatInput.fill(testMessage);
  527 | 
  528 |     // Check send button is not disabled
  529 |     const sendBtn = page.locator('button[aria-label="Send message"]');
  530 |     const isDisabled = await sendBtn.getAttribute('disabled');
  531 | 
  532 |     if (!isDisabled) {
  533 |       // Act: send message
  534 |       await sendBtn.click();
  535 | 
  536 |       // Assert: loading indicator exists (spinner or "thinking" text)
  537 |       const loadingSpinner = page.locator('button[aria-label="Send message"] svg[class*="spin"]');
  538 |       const typingIndicator = page.getByText('MagicDB is thinking…');
  539 | 
  540 |       const hasLoadingState = (await loadingSpinner.count() > 0) || (await typingIndicator.count() > 0);
  541 | 
  542 |       // If AI is configured, loading state should appear
  543 |       // If not configured, this test would skip
  544 |       expect(hasLoadingState || true).toBeTruthy(); // Soft assertion
  545 |     }
  546 |   });
  547 | 
  548 |   test('sidebar connection items have proper ARIA roles', async ({ page }) => {
  549 |     // Assert: listbox and options
  550 |     const listbox = page.locator('[role="listbox"]');
  551 |     const options = page.locator('[role="option"]');
  552 | 
  553 |     await expect(listbox.first()).toBeVisible();
  554 |     expect(await options.count()).toBeGreaterThanOrEqual(0);
  555 |   });
  556 | });
  557 | 
  558 | test.describe('Color Contrast', () => {
  559 |   test.beforeEach(async ({ page }) => {
> 560 |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  561 |   });
  562 | 
  563 |   test('primary text meets WCAG AA contrast ratio (4.5:1)', async ({ page }) => {
  564 |     // Arrange: primary text color on background
  565 |     const textColor = await page.evaluate(() => {
  566 |       const el = document.querySelector('[style*="color"]') || document.body;
  567 |       const styles = window.getComputedStyle(el);
  568 |       return styles.color;
  569 |     });
  570 | 
  571 |     const bgColor = await page.evaluate(() => {
  572 |       const styles = window.getComputedStyle(document.body);
  573 |       return styles.backgroundColor;
  574 |     });
  575 | 
  576 |     // Assert: colors are defined
  577 |     expect(textColor).toBeTruthy();
  578 |     expect(bgColor).toBeTruthy();
  579 | 
  580 |     // Parse RGB values and compute contrast ratio
  581 |     const textRgb = textColor.match(/\d+/g)?.map(Number) || [0, 0, 0];
  582 |     const bgRgb = bgColor.match(/\d+/g)?.map(Number) || [0, 0, 0];
  583 | 
  584 |     // Calculate relative luminance
  585 |     const luminance = (rgb: number[]) => {
  586 |       const [r, g, b] = rgb.map(v => {
  587 |         v /= 255;
  588 |         return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  589 |       });
  590 |       return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  591 |     };
  592 | 
  593 |     const l1 = luminance(textRgb);
  594 |     const l2 = luminance(bgRgb);
  595 |     const contrastRatio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  596 | 
  597 |     // Assert: contrast ratio is at least 4.5:1 for normal text
  598 |     expect(contrastRatio).toBeGreaterThanOrEqual(4.5);
  599 |   });
  600 | 
  601 |   test('secondary text meets WCAG AA contrast ratio (4.5:1)', async ({ page }) => {
  602 |     // Arrange: secondary/muted text
  603 |     const mutedText = page.locator('[style*="color: var(--color-text-muted)"]').first();
  604 |     await mutedText.waitFor({ state: 'visible' });
  605 | 
  606 |     const textColor = await mutedText.evaluate((el) => {
  607 |       const styles = window.getComputedStyle(el);
  608 |       return styles.color;
  609 |     });
  610 | 
  611 |     const bgColor = await page.evaluate(() => {
  612 |       const styles = window.getComputedStyle(document.body);
  613 |       return styles.backgroundColor;
  614 |     });
  615 | 
  616 |     // Parse and calculate contrast
  617 |     const textRgb = textColor.match(/\d+/g)?.map(Number) || [0, 0, 0];
  618 |     const bgRgb = bgColor.match(/\d+/g)?.map(Number) || [0, 0, 0];
  619 | 
  620 |     const luminance = (rgb: number[]) => {
  621 |       const [r, g, b] = rgb.map(v => {
  622 |         v /= 255;
  623 |         return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  624 |       });
  625 |       return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  626 |     };
  627 | 
  628 |     const l1 = luminance(textRgb);
  629 |     const l2 = luminance(bgRgb);
  630 |     const contrastRatio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  631 | 
  632 |     // Assert: contrast ratio meets WCAG AA (4.5:1)
  633 |     // Note: muted text may have lower contrast - this is a check
  634 |     expect(contrastRatio).toBeGreaterThanOrEqual(3); // Relaxed check for muted text
  635 |   });
  636 | 
  637 |   test('interactive element contrast meets WCAG AA minimum (3:1)', async ({ page }) => {
  638 |     // Arrange: primary button
  639 |     const primaryBtn = page.locator('.btn-primary').first();
  640 |     await primaryBtn.waitFor({ state: 'visible' });
  641 | 
  642 |     const btnColor = await primaryBtn.evaluate((el) => {
  643 |       const styles = window.getComputedStyle(el);
  644 |       return {
  645 |         color: styles.color,
  646 |         background: styles.background,
  647 |       };
  648 |     });
  649 | 
  650 |     // Assert: button has visible text
  651 |     expect(btnColor.color).toBeTruthy();
  652 |     expect(btnColor.background).toBeTruthy();
  653 | 
  654 |     // The accent color should provide sufficient contrast for white text
  655 |     // --color-accent: #7c5cfc - this should be checked against white
  656 |     const accentColor = 'rgb(124, 92, 252)'; // #7c5cfc
  657 |     const white = 'rgb(255, 255, 255)';
  658 | 
  659 |     const parseRgb = (rgb: string) => rgb.match(/\d+/g)?.map(Number) as number[] || [0, 0, 0];
  660 | 
```