import { type Page, expect, test } from "@playwright/test";

/**
 * Phase 7 QA — the Supabase-backed analytics page (authenticated). Runs in the
 * `authenticated` project, reusing the session from auth.setup.ts. Seeds one
 * task so the page is non-empty, then asserts the overview cards and section
 * headings render, and cleans the task up in a best-effort teardown. Skips
 * without E2E_TEST_EMAIL / E2E_TEST_PASSWORD. The unauthenticated /analytics
 * redirect lives in auth.spec.ts. See tests/e2e/MANUAL_QA.md for the manual path.
 */
const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;

function unique(prefix: string): string {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

async function waitForHydration(page: Page): Promise<void> {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
}

async function createTask(page: Page, title: string): Promise<void> {
  await page.goto("/tasks");
  await waitForHydration(page);
  await page.getByRole("button", { name: "New task" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill(title);
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
}

test.describe("Authenticated analytics", () => {
  let createdTitle: string | null = null;

  test.beforeEach(() => {
    test.skip(
      !email || !password,
      "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD to run the authenticated suite.",
    );
    createdTitle = null;
  });

  test.afterEach(async ({ page }) => {
    if (!createdTitle) return;
    page.on("dialog", (dialog) => dialog.accept().catch(() => {}));
    try {
      await page.goto("/tasks");
      await waitForHydration(page);
      const scope = page
        .locator("div")
        .filter({ hasText: createdTitle })
        .filter({ has: page.getByRole("button", { name: "Delete task" }) })
        .last();
      await scope.getByRole("button", { name: "Delete task" }).click({ timeout: 5_000 });
    } catch {
      // Best-effort cleanup only.
    }
  });

  test("authenticated user can access /analytics", async ({ page }) => {
    await page.goto("/analytics");
    await expect(page).toHaveURL(/\/analytics$/);
    await expect(page.getByRole("heading", { name: "Analytics", level: 1 })).toBeVisible();
    await waitForHydration(page);
  });

  test("analytics renders overview cards and section headings", async ({ page }) => {
    // Seed one task so the page is non-empty (avoids the global empty state).
    const title = unique("E2E analytics task");
    await createTask(page, title);
    createdTitle = title;

    await page.goto("/analytics");
    await waitForHydration(page);

    // Overview metric cards.
    await expect(page.getByText("Total tasks")).toBeVisible();
    await expect(page.getByText("Completion rate")).toBeVisible();

    // Section headings across task / project / resource / sprint analytics.
    await expect(page.getByRole("heading", { name: "Tasks", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Progress by area", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Projects", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Resources", level: 2 })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Sprints & reminders", level: 2 }),
    ).toBeVisible();

    // A representative chart card title.
    await expect(page.getByText("Task status")).toBeVisible();
  });
});
