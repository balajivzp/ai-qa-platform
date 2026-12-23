import { defineConfig, devices } from '@playwright/test'

// REACT 21.9 (Should): a few deterministic E2E tests against a production build, in a real browser.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // no `.only` in CI
  retries: 0, // a flaky test is fixed, not retried (NODE 17.5 applies the same principle)
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Serve the production build (REACT 21.9), not the dev server.
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
