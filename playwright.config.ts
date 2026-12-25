import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 2 : 0,
  webServer: { command: 'npx vite preview --config vite.shell.config.ts --port 4321 --strictPort', port: 4321, reuseExistingServer: true },
  use: { baseURL: 'http://localhost:4321', serviceWorkers: 'block', launchOptions: { executablePath: process.env.CHROME_PATH } },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'phone', use: { ...devices['Pixel 7'] } }],
});
