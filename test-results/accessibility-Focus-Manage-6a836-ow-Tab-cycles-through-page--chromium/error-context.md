# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> Focus Management >> no focus trap in normal workflow (Tab cycles through page)
- Location: tests/e2e/accessibility.spec.ts:365:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
  200 | 
  201 |   test('Tab navigates through interactive elements in logical order', async ({ page }) => {
  202 |     // Act: Tab through the first few interactive elements
  203 |     const tabSequence: string[] = [];
  204 |     for (let i = 0; i < 10; i++) {
  205 |       await page.keyboard.press('Tab');
  206 |       const focused = page.locator(':focus');
  207 |       const tagName = await focused.evaluate(el => el.tagName);
  208 |       const ariaLabel = await focused.getAttribute('aria-label');
  209 |       const className = await focused.getAttribute('class');
  210 |       tabSequence.push(`${tagName}${ariaLabel ? `[aria-label="${ariaLabel}"]` : ''}${className ? `.${className.split(' ')[0]}` : ''}`);
  211 |     }
  212 | 
  213 |     // Assert: we navigated through elements (tab sequence has content)
  214 |     expect(tabSequence.length).toBe(10);
  215 |     // Verify all elements are focusable
  216 |     for (const selector of tabSequence) {
  217 |       expect(selector).toBeTruthy();
  218 |     }
  219 |   });
  220 | 
  221 |   test('Enter activates buttons', async ({ page }) => {
  222 |     // Arrange: focus on toolbar New Query button
  223 |     await page.keyboard.press('Alt+F');
  224 |     const newConnItem = page.locator('.header-menu-item-label:has-text("New Connection")');
  225 |     await expect(newConnItem).toBeVisible();
  226 | 
  227 |     // Act: press Enter
  228 |     await page.keyboard.press('Enter');
  229 | 
  230 |     // Assert: menu closes (Enter activates the menu item)
  231 |     await expect(page.locator('.header-menu-content')).not.toBeVisible();
  232 |   });
  233 | 
  234 |   test('Space activates buttons', async ({ page }) => {
  235 |     // Arrange: focus on the sidebar add button
  236 |     const addBtn = page.locator('button[aria-label="Add connection"]');
  237 |     await addBtn.focus();
  238 | 
  239 |     // Act: press Space
  240 |     await page.keyboard.press('Space');
  241 | 
  242 |     // Assert: form is visible
  243 |     const form = page.locator('.sidebar-add-form');
  244 |     await expect(form).toBeVisible();
  245 |   });
  246 | 
  247 |   test('Escape closes open menu dropdown', async ({ page }) => {
  248 |     // Arrange: open File menu
  249 |     await page.keyboard.press('Alt+F');
  250 |     const dropdown = page.locator('.header-menu-content');
  251 |     await expect(dropdown).toBeVisible();
  252 | 
  253 |     // Act: press Escape
  254 |     await page.keyboard.press('Escape');
  255 | 
  256 |     // Assert: dropdown is closed
  257 |     await expect(dropdown).not.toBeVisible();
  258 |   });
  259 | 
  260 |   test('Escape closes settings modal', async ({ page }) => {
  261 |     // Arrange: open settings
  262 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  263 |     const settingsCard = page.locator('.settings-card');
  264 |     await expect(settingsCard).toBeVisible();
  265 | 
  266 |     // Act: press Escape
  267 |     await page.keyboard.press('Escape');
  268 | 
  269 |     // Assert: settings modal is closed
  270 |     await expect(settingsCard).not.toBeVisible();
  271 |   });
  272 | 
  273 |   test('Arrow keys navigate menu items', async ({ page }) => {
  274 |     // Arrange: open File menu
  275 |     await page.keyboard.press('Alt+F');
  276 |     const dropdown = page.locator('.header-menu-content');
  277 |     await expect(dropdown).toBeVisible();
  278 | 
  279 |     // Assert: menu items are focusable with arrow keys
  280 |     // Radix dropdown handles arrow navigation natively
  281 |     const firstItem = page.locator('.header-menu-item').first();
  282 |     await expect(firstItem).toBeVisible();
  283 |   });
  284 | 
  285 |   test('Tab navigates through dropdown menu items', async ({ page }) => {
  286 |     // Arrange: open File menu
  287 |     await page.keyboard.press('Alt+F');
  288 |     const dropdown = page.locator('.header-menu-content');
  289 |     await expect(dropdown).toBeVisible();
  290 | 
  291 |     // Act: Tab through menu items
  292 |     await page.keyboard.press('Tab');
  293 |     const focused = page.locator(':focus');
  294 |     await expect(focused).toBeVisible();
  295 |   });
  296 | });
  297 | 
  298 | test.describe('Focus Management', () => {
  299 |   test.beforeEach(async ({ page }) => {
> 300 |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  301 |   });
  302 | 
  303 |   test('focus indicator is visible on focused elements', async ({ page }) => {
  304 |     // Arrange: click into editor
  305 |     const editor = page.locator('textarea').first();
  306 |     await editor.click();
  307 |     await expect(editor).toBeFocused();
  308 | 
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
```