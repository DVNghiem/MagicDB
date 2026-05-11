import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'app://localhost',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: { width: 800, height: 600 },
    actionTimeout: 15000,
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: undefined, // Tauri runs the web server; no need for webServer config
});
