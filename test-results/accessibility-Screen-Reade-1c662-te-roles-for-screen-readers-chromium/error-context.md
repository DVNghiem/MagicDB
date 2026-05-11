# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> Screen Reader Compatibility >> error messages use appropriate roles for screen readers
- Location: tests/e2e/accessibility.spec.ts:500:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  309 |     // Assert: editor has focus styling
  310 |     const focusStyles = await editor.evaluate((el) => {
  311 |       const styles = window.getComputedStyle(el);
  312 |       return {
  313 |         borderColor: styles.borderColor,
  314 |         boxShadow: styles.boxShadow,
  315 |         outlineWidth: styles.outlineWidth,
  316 |       };
  317 |     });
  318 | 
  319 |     // Focus should have either box-shadow (accent glow) or outline
  320 |     const hasFocusIndicator =
  321 |       focusStyles.boxShadow.includes('var(--color-accent)') ||
  322 |       focusStyles.boxShadow.includes('rgb(124, 92, 252)') ||
  323 |       focusStyles.outlineWidth !== '0px';
  324 |     expect(hasFocusIndicator).toBeTruthy();
  325 |   });
  326 | 
  327 |   test('focus is trapped within settings modal when open', async ({ page }) => {
  328 |     // Arrange: open settings
  329 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  330 |     const settingsCard = page.locator('.settings-card');
  331 |     await expect(settingsCard).toBeVisible();
  332 | 
  333 |     // Get first focusable element in modal
  334 |     const firstFocusable = page.locator('.settings-card button, .settings-card input, .settings-card select, .settings-card textarea').first();
  335 |     await firstFocusable.focus();
  336 | 
  337 |     // Assert: first element is focusable
  338 |     await expect(firstFocusable).toBeFocused();
  339 | 
  340 |     // Note: Full focus trap testing requires Tab cycling through modal
  341 |     // and verifying focus doesn't escape. Radix UI dialog provides this.
  342 |     const closeBtn = page.locator('button[aria-label="Close settings"]');
  343 |     await expect(closeBtn).toBeVisible();
  344 |   });
  345 | 
  346 |   test('focus returns to trigger when modal closes', async ({ page }) => {
  347 |     // Arrange: open settings via toolbar button
  348 |     const settingsBtn = page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first();
  349 |     await settingsBtn.click();
  350 |     const settingsCard = page.locator('.settings-card');
  351 |     await expect(settingsCard).toBeVisible();
  352 | 
  353 |     // Act: close settings with Escape
  354 |     await page.keyboard.press('Escape');
  355 | 
  356 |     // Assert: settings is closed
  357 |     await expect(settingsCard).not.toBeVisible();
  358 | 
  359 |     // Assert: focus should return to settings button or nearby element
  360 |     // The app should handle focus restoration
  361 |     const focused = page.locator(':focus');
  362 |     await expect(focused).toBeAttached();
  363 |   });
  364 | 
  365 |   test('no focus trap in normal workflow (Tab cycles through page)', async ({ page }) => {
  366 |     // Arrange: start fresh
  367 |     await page.goto('/');
  368 | 
  369 |     // Act: Tab through several elements
  370 |     const focusedElements: string[] = [];
  371 |     for (let i = 0; i < 5; i++) {
  372 |       await page.keyboard.press('Tab');
  373 |       const focused = page.locator(':focus');
  374 |       const tagName = await focused.evaluate(el => el.tagName);
  375 |       focusedElements.push(tagName);
  376 |     }
  377 | 
  378 |     // Assert: focus moved through different elements (no infinite loop)
  379 |     const uniqueElements = new Set(focusedElements);
  380 |     expect(uniqueElements.size).toBeGreaterThan(1);
  381 |   });
  382 | 
  383 |   test('Ctrl+K focuses query textarea', async ({ page }) => {
  384 |     // Arrange: click somewhere else first
  385 |     await page.locator('body').click();
  386 | 
  387 |     // Act: press Ctrl+K
  388 |     await page.keyboard.press('Control+K');
  389 | 
  390 |     // Assert: first textarea (query editor) is focused
  391 |     const editor = page.locator('textarea').first();
  392 |     await expect(editor).toBeFocused();
  393 |   });
  394 | 
  395 |   test('clicking into chat input gives chat focus', async ({ page }) => {
  396 |     // Arrange: get chat input textarea
  397 |     const chatInput = page.locator('textarea.input-field').first();
  398 | 
  399 |     // Act: click into chat input
  400 |     await chatInput.click();
  401 | 
  402 |     // Assert: chat input is focused
  403 |     await expect(chatInput).toBeFocused();
  404 |   });
  405 | });
  406 | 
  407 | test.describe('Screen Reader Compatibility', () => {
  408 |   test.beforeEach(async ({ page }) => {
> 409 |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  410 |   });
  411 | 
  412 |   test('uses semantic HTML elements (button, input, nav, main)', async ({ page }) => {
  413 |     // Assert: semantic button elements
  414 |     const buttons = page.locator('button');
  415 |     expect(await buttons.count()).toBeGreaterThan(0);
  416 | 
  417 |     // Assert: semantic input elements
  418 |     const inputs = page.locator('input, textarea, select');
  419 |     expect(await inputs.count()).toBeGreaterThan(0);
  420 | 
  421 |     // Assert: semantic nav element
  422 |     const nav = page.locator('nav, [role="navigation"]');
  423 |     expect(await nav.count()).toBeGreaterThan(0);
  424 |   });
  425 | 
  426 |   test('heading hierarchy is logical (h1 -> h2 -> h3)', async ({ page }) => {
  427 |     // Act: get all headings
  428 |     const headings = await page.evaluate(() => {
  429 |       const els = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  430 |       return Array.from(els).map(el => ({
  431 |         tag: el.tagName,
  432 |         text: el.textContent?.trim().substring(0, 50),
  433 |       }));
  434 |     });
  435 | 
  436 |     // Assert: headings exist
  437 |     expect(headings.length).toBeGreaterThan(0);
  438 | 
  439 |     // Assert: check for proper hierarchy (no h4 after h1 without h2/h3)
  440 |     let maxLevel = 0;
  441 |     for (const h of headings) {
  442 |       const level = parseInt(h.tag.substring(1));
  443 |       // Skip checking the first heading - it could be h1 or h2
  444 |       if (maxLevel === 0) {
  445 |         maxLevel = level;
  446 |       } else {
  447 |         // Subsequent headings should not skip levels
  448 |         expect(level - maxLevel).toBeLessThanOrEqual(1);
  449 |       }
  450 |       maxLevel = Math.max(maxLevel, level);
  451 |     }
  452 | 
  453 |     // Assert: SQL Editor heading exists
  454 |     const hasSqlEditorHeading = headings.some(h =>
  455 |       h.text?.includes('SQL Editor') || h.text?.includes('MagicChat')
  456 |     );
  457 |     expect(hasSqlEditorHeading).toBeTruthy();
  458 |   });
  459 | 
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
```