import { type Page, expect, test } from "@playwright/test";

/**
 * Phase 5.5 QA — authenticated, Supabase-backed CRUD. Runs in the
 * `authenticated` project, which reuses the session saved by auth.setup.ts.
 *
 * These tests require a confirmed Supabase user via E2E_TEST_EMAIL /
 * E2E_TEST_PASSWORD; without them the whole suite skips (and the setup writes an
 * empty session). They create real rows in the configured project, then delete
 * them again in a best-effort teardown (see afterEach). Prefer a dedicated test
 * account. See tests/e2e/MANUAL_QA.md for the manual fallback.
 */
const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;

/** A row created during a test, to be removed in teardown. */
interface CreatedRow {
  route: string;
  title: string;
  /** aria-label of the row/card delete button, e.g. "Delete task". */
  deleteLabel: string;
}

/** A collision-proof title so assertions never match unrelated rows. */
function unique(prefix: string): string {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

/** Wait until the store has hydrated (the loading skeleton is gone). */
async function waitForHydration(page: Page): Promise<void> {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
}

test.describe("Authenticated CRUD", () => {
  /** Rows created by the current test; cleared per test, drained in teardown. */
  let created: CreatedRow[] = [];

  test.beforeEach(() => {
    test.skip(
      !email || !password,
      "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD to run the authenticated CRUD suite.",
    );
    created = [];
  });

  // Best-effort teardown: delete each row this test created via the UI. The
  // delete buttons are guarded by window.confirm, so we auto-accept. Any failure
  // here is swallowed so a flaky cleanup never fails an otherwise-passing test.
  test.afterEach(async ({ page }) => {
    if (created.length === 0) return;
    page.on("dialog", (dialog) => dialog.accept().catch(() => {}));

    for (const { route, title, deleteLabel } of created) {
      try {
        await page.goto(route);
        await waitForHydration(page);
        // The tasks page persists its view; if a test failed mid-board the
        // row delete button only exists in the list view, so switch back.
        const listToggle = page.getByRole("button", { name: "List" });
        if (await listToggle.isVisible().catch(() => false)) {
          await listToggle.click();
        }
        // The deepest element containing both the unique title and the row's
        // delete button is the row/card for this item.
        const scope = page
          .locator("div")
          .filter({ hasText: title })
          .filter({ has: page.getByRole("button", { name: deleteLabel }) })
          .last();
        await scope.getByRole("button", { name: deleteLabel }).click({ timeout: 5_000 });
        await expect(page.getByText(title)).toHaveCount(0, { timeout: 10_000 });
      } catch {
        // Leave the row in place if cleanup fails; it's best-effort only.
      }
    }
  });

  test("authenticated user can access /tasks", async ({ page }) => {
    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
    await expect(page.getByRole("button", { name: "New task" })).toBeVisible();
  });

  test("user can create a task", async ({ page }) => {
    const title = unique("E2E task");
    await page.goto("/tasks");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New task" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create task" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/tasks", title, deleteLabel: "Delete task" });
  });

  test("a created task persists after a page reload", async ({ page }) => {
    const title = unique("E2E persist");
    await page.goto("/tasks");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New task" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create task" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/tasks", title, deleteLabel: "Delete task" });

    await page.reload();
    await waitForHydration(page);
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
  });

  test("user can update a task's status", async ({ page }) => {
    const title = unique("E2E status");
    await page.goto("/tasks");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New task" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create task" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/tasks", title, deleteLabel: "Delete task" });

    // Toggling the checkbox flips the task to "done" via setTaskStatus; the
    // accessible name updates to reflect the new state.
    await page.getByRole("checkbox", { name: `Mark "${title}" done` }).click();
    await expect(
      page.getByRole("checkbox", { name: `Mark "${title}" not done` }),
    ).toBeVisible({ timeout: 15_000 });

    // The change survives a reload (persisted to Supabase).
    await page.reload();
    await waitForHydration(page);
    await expect(
      page.getByRole("checkbox", { name: `Mark "${title}" not done` }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("user can move a task between board columns via the card menu", async ({ page }) => {
    const title = unique("E2E board");
    await page.goto("/tasks");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New task" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create task" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/tasks", title, deleteLabel: "Delete task" });

    // Switch to the board: the new task starts in the "Not started" column.
    await page.getByRole("button", { name: "Board" }).click();
    const notStarted = page.locator('section[aria-label="Not started column"]');
    await expect(notStarted.getByText(title)).toBeVisible();

    // The card menu is the pointer-free path for moving between columns.
    // exact: true — the draggable card is itself a role=button whose accessible
    // name contains this label, so a substring match would hit both.
    await notStarted
      .getByRole("button", { name: `Task actions for "${title}"`, exact: true })
      .click();
    await page.getByRole("menuitem", { name: "Move to" }).click();
    await page.getByRole("menuitem", { name: "In progress" }).click();

    const inProgress = page.locator('section[aria-label="In progress column"]');
    await expect(inProgress.getByText(title)).toBeVisible({ timeout: 15_000 });

    // The move survives a reload (persisted to Supabase).
    await page.reload();
    await waitForHydration(page);
    await expect(inProgress.getByText(title)).toBeVisible({ timeout: 15_000 });

    // Return to the list view so the teardown's delete button is reachable.
    await page.getByRole("button", { name: "List" }).click();
  });

  test("user can create a resource", async ({ page }) => {
    const title = unique("E2E resource");
    await page.goto("/resources");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New resource" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create resource" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/resources", title, deleteLabel: "Delete resource" });
  });

  test("user can create a project", async ({ page }) => {
    const title = unique("E2E project");
    await page.goto("/projects");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New project" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create project" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/projects", title, deleteLabel: "Delete project" });
  });

  test("user can create a goal", async ({ page }) => {
    const title = unique("E2E goal");
    await page.goto("/goals");
    await waitForHydration(page);

    await page.getByRole("button", { name: "New goal" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill(title);
    await dialog.getByRole("button", { name: "Create goal" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
    created.push({ route: "/goals", title, deleteLabel: "Delete goal" });
  });
});
