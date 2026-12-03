import { defineConfig } from '@playwright/test';

/**
 * Smoke tests run against the web build in two viewports: a desktop browser showing the
 * 430px column, and a phone-sized window (SHELL-01).
 *
 * The browsers installed for Playwright on this machine do not match the version pinned
 * here, so the desktop project uses the system Chrome. In CI, drop `channel` and run
 * `pnpm exec playwright install chromium` first.
 */
const PORT = 8091;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    // No `--web`: that flag opens a browser. The web app is served at the dev server's root either way.
    command: `pnpm exec expo start --localhost --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 240_000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 }, channel: 'chrome' } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, channel: 'chrome' } },
  ],
});
