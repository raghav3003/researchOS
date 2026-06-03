import { expect, test } from "@playwright/test";

/**
 * Phase 5 QA. The core app is now gated by Supabase Auth (see proxy.ts):
 * unauthenticated users are redirected to /login. These smoke tests require a
 * configured Supabase project (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY in
 * .env.local) so the proxy can construct its client; without env the dev server
 * cannot evaluate the session.
 */
test.describe("Auth gating", () => {
  test("redirects unauthenticated users from a protected route to /login", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("login page renders the email/password form", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("heading", { name: "ResearchOS" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });
});
