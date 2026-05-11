# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> Keyboard Navigation >> Tab navigates through interactive elements in logical order
- Location: tests/e2e/accessibility.spec.ts:201:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at app://localhost/
Call log:
  - navigating to "app://localhost/", waiting until "load"

```

# Test source

```ts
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
  119 |       }
  120 |     }
  121 |   });
  122 | 
  123 |   test('should have accessible label on settings close button', async ({ page }) => {
  124 |     // Arrange: open settings
  125 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  126 |     const settingsModal = page.locator('.settings-card, [role="dialog"]');
  127 |     await expect(settingsModal).toBeVisible();
  128 | 
  129 |     // Assert
  130 |     const closeBtn = page.locator('button[aria-label="Close settings"]');
  131 |     await expect(closeBtn).toBeVisible();
  132 |     await expect(closeBtn).toHaveAttribute('aria-label', 'Close settings');
  133 |   });
  134 | 
  135 |   test('should have accessible label on paste API key button', async ({ page }) => {
  136 |     // Arrange: open settings
  137 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  138 |     const settingsModal = page.locator('.settings-card, [role="dialog"]');
  139 |     await expect(settingsModal).toBeVisible();
  140 | 
  141 |     // Assert
  142 |     const pasteBtn = page.locator('button[aria-label="Paste API key"]');
  143 |     await expect(pasteBtn).toBeVisible();
  144 |   });
  145 | 
  146 |   test('should have role="navigation" on sidebar navigation element', async ({ page }) => {
  147 |     // Arrange
  148 |     const sidebar = page.locator('[role="navigation"]');
  149 | 
  150 |     // Assert
  151 |     await expect(sidebar).toBeVisible();
  152 |   });
  153 | 
  154 |   test('should have role="listbox" on connections list', async ({ page }) => {
  155 |     // Arrange
  156 |     const connectionsList = page.locator('[role="listbox"]');
  157 | 
  158 |     // Assert
  159 |     await expect(connectionsList.first()).toBeVisible();
  160 |   });
  161 | 
  162 |   test('should have role="dialog" on settings modal', async ({ page }) => {
  163 |     // Arrange: open settings
  164 |     await page.locator('button[aria-label*="Settings"], button:has-text("Settings")').first().click();
  165 | 
  166 |     // The backdrop has role="presentation", the inner card is the actual dialog
  167 |     const settingsCard = page.locator('.settings-card');
  168 | 
  169 |     // Assert: card should be visible with dialog semantics
  170 |     await expect(settingsCard).toBeVisible();
  171 |   });
  172 | 
  173 |   test('results table should have proper headers', async ({ page }) => {
  174 |     // Arrange: execute a query to get results
  175 |     const editor = page.locator('textarea').first();
  176 |     await editor.fill('SELECT 1 as value');
  177 |     await page.keyboard.press('Control+Enter');
  178 | 
  179 |     // Wait for results
  180 |     const resultsTable = page.locator('.results-table, table').first();
  181 |     await expect(resultsTable).toBeVisible();
  182 | 
  183 |     // Assert: table should have thead with th elements
  184 |     const thead = page.locator('.results-table thead, table thead');
  185 |     const thElements = page.locator('.results-table th, table th');
  186 |     await expect(thead).toBeVisible();
  187 |     expect(await thElements.count()).toBeGreaterThan(0);
  188 | 
  189 |     // Assert: th elements should have text content
  190 |     const firstTh = thElements.first();
  191 |     const text = await firstTh.textContent();
  192 |     expect(text).toBeTruthy();
  193 |   });
  194 | });
  195 | 
  196 | test.describe('Keyboard Navigation', () => {
  197 |   test.beforeEach(async ({ page }) => {
> 198 |     await page.goto('/');
      |                ^ Error: page.goto: net::ERR_ABORTED at app://localhost/
  199 |   });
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
```