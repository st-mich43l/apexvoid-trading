import { defineConfig, devices } from '@playwright/test';

// E2E_BASE_URL points the suite at an already running server (the Docker image, or production).
const external = process.env.E2E_BASE_URL;
const baseURL = external ?? 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL, locale: 'en-US', timezoneId: 'UTC' },
  webServer: external ? undefined : { command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url: baseURL, reuseExistingServer: false },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
