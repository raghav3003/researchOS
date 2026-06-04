import { type Page, expect, test } from "@playwright/test";

/**
 * Phase 6 QA — authenticated, Supabase-backed sprints + reminders. Runs in the
 * `authenticated` project, reusing the session saved by auth.setup.ts.
 *
 * Like crud.spec.ts, these require a confirmed Supabase user via E2E_TEST_EMAIL /
 * E2E_TEST_PASSWORD; without them the whole suite skips. They create real rows
 * (sprints, tasks) and remove them in a best-effort teardown. Prefer a dedicated
 * test account. See tests/e2e/MANUAL_QA.md for the manual fallback.
 */
const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;

/** A row created during a test, to be removed in teardown. */
interface CreatedRow {
  route: string;
  title: string;
  /** aria-label of the row/card delete button, e.g. "Delete sprint". */
  deleteLabel: string;
}

/** A collision-proof title so assertions never match unrelated rows. */
function unique(prefix: string): string {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

/** Local date-only `YYYY-MM-DD`, `days` from today (negative = past). */
function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Wait until the store has hydrated (the loading skeleton is gone). */
async function waitForHydration(page: Page): Promise<void> {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
}

/** Create a task via the /tasks dialog; optionally set its due date. */
async function createTask(page: Page, title: string, dueDate?: string): Promise<void> {
  await page.goto("/tasks");
  await waitForHydration(page);
  await page.getByRole("button", { name: "New task" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill(title);
  if (dueDate) await dialog.getByLabel("Due date").fill(dueDate);
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
}

/** Create a sprint via the /sprints dialog (defaults to a current, one-week window). */
async function createSprint(page: Page, title: string): Promise<void> {
  await page.goto("/sprints");
  await waitForHydration(page);
  await page.getByRole("button", { name: "New sprint" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill(title);
  await dialog.getByRole("button", { name: "Create sprint" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(title).first()).toBeVisible({ timeout: 15_000 });
}

test.describe("Authenticated sprints + reminders", () => {
  let created: CreatedRow[] = [];

  test.beforeEach(() => {
    test.skip(
      !email || !password,
      "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD to run the authenticated suite.",
    );
    created = [];
  });

  // Best-effort teardown: delete each row this test created via the UI. The
  // delete buttons are guarded by window.confirm, so we auto-accept. Failures
  // here are swallowed so a flaky cleanup never fails an otherwise-passing test.
  test.afterEach(async ({ page }) => {
    if (created.length === 0) return;
    page.on("dialog", (dialog) => dialog.accept().catch(() => {}));

    for (const { route, title, deleteLabel } of created) {
      try {
        await page.goto(route);
        await waitForHydration(page);
        const scope = page
          .locator("div")
          .filter({ hasText: title })
          .filter({ has: page.getByRole("button", { name: deleteLabel }) })
          .last();
        await scope.getByRole("button", { name: deleteLabel }).click({ timeout: 5_000 });
      } catch {
        // Leave the row in place if cleanup fails; it's best-effort only.
      }
    }
  });

  test("authenticated user can access /sprints", async ({ page }) => {
    await page.goto("/sprints");
    await expect(page).toHaveURL(/\/sprints$/);
    await expect(page.getByRole("heading", { name: "Sprints" })).toBeVisible();
    await waitForHydration(page);
    await expect(page.getByRole("button", { name: "New sprint" }).first()).toBeVisible();
  });

  test("user can create a sprint", async ({ page }) => {
    const title = unique("E2E sprint");
    await createSprint(page, title);
    created.push({ route: "/sprints", title, deleteLabel: "Delete sprint" });
    // The new sprint (a current one) becomes the selected detail panel.
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });

  test("adding a task to a sprint and completing it drives progress to 100%", async ({
    page,
  }) => {
    const taskTitle = unique("E2E sprint task");
    const sprintTitle = unique("E2E sprint progress");

    await createTask(page, taskTitle);
    created.push({ route: "/tasks", title: taskTitle, deleteLabel: "Delete task" });

    await createSprint(page, sprintTitle);
    created.push({ route: "/sprints", title: sprintTitle, deleteLabel: "Delete sprint" });

    // Assign the task to the (auto-selected, current) sprint.
    await page.getByRole("button", { name: "Assign tasks" }).click();
    const assign = page.getByRole("dialog");
    await assign.getByRole("checkbox", { name: `Add "${taskTitle}" to sprint` }).click();
    await assign.getByRole("button", { name: "Done" }).click();
    await expect(assign).toBeHidden();

    // The task now shows in the detail panel; completing it makes progress 100%.
    await page.getByRole("checkbox", { name: `Mark "${taskTitle}" done` }).click();
    await expect(page.getByText("100%").first()).toBeVisible({ timeout: 15_000 });
  });

  test("dashboard shows the current sprint", async ({ page }) => {
    const title = unique("E2E dashboard sprint");
    await createSprint(page, title);
    created.push({ route: "/sprints", title, deleteLabel: "Delete sprint" });

    await page.goto("/dashboard");
    await waitForHydration(page);
    // The weekly sprint card should render a real sprint, not its empty state.
    await expect(page.getByText("Weekly sprint")).toBeVisible();
    await expect(page.getByText("No active sprint")).toHaveCount(0);
  });

  test("an overdue task appears on the reminders page", async ({ page }) => {
    const title = unique("E2E overdue");
    await createTask(page, title, dateOffset(-2));
    created.push({ route: "/tasks", title, deleteLabel: "Delete task" });

    await page.goto("/reminders");
    await waitForHydration(page);
    await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible();
    await expect(page.getByText("Overdue").first()).toBeVisible();
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
  });
});
