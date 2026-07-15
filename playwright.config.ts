import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;

/** Saved authenticated session (written by tests/e2e/auth.setup.ts). */
export const STORAGE_STATE = "playwright/.auth/user.json";

/**
 * Phase 5.5 QA. The app is gated by Supabase Auth (see proxy.ts):
 *   - `chromium` runs the unauthenticated smoke tests (login + redirect). These
 *     require a configured Supabase project (NEXT_PUBLIC_SUPABASE_URL / key in
 *     .env.local) so the proxy can construct its client.
 *   - `setup` signs in once via the UI using E2E_TEST_EMAIL / E2E_TEST_PASSWORD
 *     and saves the session to STORAGE_STATE.
 *   - `authenticated` reuses that session to exercise CRUD. When the E2E_TEST_*
 *     env vars are absent, setup writes an empty session and the CRUD tests skip
 *     themselves (see tests/e2e/crud.spec.ts and the manual QA checklist in
 *     tests/e2e/MANUAL_QA.md).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "chromium",
      testMatch: /auth\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "authenticated",
      testMatch: /(crud|sprints|analytics)\.spec\.ts/,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
