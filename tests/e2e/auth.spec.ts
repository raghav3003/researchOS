import { expect, test } from "@playwright/test";

/**
 * Phase 5.5 QA — unauthenticated smoke tests. The core app is gated by Supabase
 * Auth (see proxy.ts): unauthenticated users are redirected to /login. These run
 * without a saved session and require a configured Supabase project
 * (NEXT_PUBLIC_SUPABASE_URL / key in .env.local) so the proxy can build its
 * client and evaluate the (absent) session.
 */
test.describe("Auth gating", () => {
  test("login page loads and renders the email/password form", async ({ page }) => {
    await page.goto("/login");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "ResearchOS" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });

  test("redirects an unauthenticated user from /tasks to /login", async ({ page }) => {
    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("redirects an unauthenticated user from /dashboard to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("redirects an unauthenticated user from /analytics to /login", async ({ page }) => {
    await page.goto("/analytics");
    await expect(page).toHaveURL(/\/login$/);
  });
});
