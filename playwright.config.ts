import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

// dist/ is served by scripts/serve-dist.mjs (per-directory index.html, 404.html with status 404).
// `vite preview` is NOT used: it rewrites deep links to the root index.html → false hydration mismatches.
// The server builds first; set E2E_SKIP_BUILD=1 to serve an existing dist/ as-is.
// A server already listening on the port is reused (make sure it serves a fresh build).
const serve = `node scripts/serve-dist.mjs ${PORT}`

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/artifacts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /webkit\.spec/ },
    // Safari-ish smoke at 390 — opt-in (E2E_WEBKIT=1, needs `npx playwright install webkit`).
    // Off by default: on macOS 14 Playwright 1.66 gets a frozen WebKit build that fails to open pages.
    ...(process.env.E2E_WEBKIT ? [{ name: 'webkit', use: { ...devices['iPhone 13'] }, testMatch: /webkit\.spec/ }] : []),
  ],
  webServer: {
    command: process.env.E2E_SKIP_BUILD ? serve : `npm run build && ${serve}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
    timeout: 300_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
