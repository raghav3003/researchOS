import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { expect, test as setup } from "@playwright/test";

import { STORAGE_STATE } from "../../playwright.config";

const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;

/** An empty storage state so the dependent `authenticated` project can load. */
const EMPTY_STATE = JSON.stringify({ cookies: [], origins: [] });

/**
 * Sign in once through the real login form and persist the Supabase session to
 * STORAGE_STATE for the authenticated CRUD project to reuse.
 *
 * Requires a confirmed Supabase user supplied via E2E_TEST_EMAIL /
 * E2E_TEST_PASSWORD. When those are absent we still write an empty session file
 * (so Playwright can start the dependent project) and skip — the CRUD tests
 * then skip themselves with the same guard.
 */
setup("authenticate", async ({ page }) => {
  mkdirSync(dirname(STORAGE_STATE), { recursive: true });

  if (!email || !password) {
    writeFileSync(STORAGE_STATE, EMPTY_STATE);
    setup.skip(
      true,
      "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD to run the authenticated CRUD suite.",
    );
    return;
  }

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  // A successful sign-in redirects to the dashboard.
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.context().storageState({ path: STORAGE_STATE });
});
