import { expect, test } from "@playwright/test";

test.describe("Dashboard", () => {
  test("loads and shows the core command-center sections", async ({ page }) => {
    const response = await page.goto("/dashboard");

    // 1. /dashboard loads.
    expect(response?.ok()).toBeTruthy();

    // 2. "Morning Command Center" header is visible (greeting prefix varies).
    await expect(
      page.getByRole("heading", { name: /Morning Command Center/ }),
    ).toBeVisible();

    // 3-6. Each core section title is visible.
    await expect(page.getByText("Today's top tasks", { exact: true })).toBeVisible();
    await expect(page.getByText("Overdue", { exact: true })).toBeVisible();
    await expect(page.getByText("Active projects", { exact: true })).toBeVisible();
    await expect(page.getByText("Reading queue", { exact: true })).toBeVisible();
  });

  test("sidebar adapts between desktop and mobile layouts", async ({ page }) => {
    await page.goto("/dashboard");

    // Desktop: persistent sidebar nav is visible, mobile menu button is not.
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Open navigation menu" }),
    ).toBeHidden();

    // Mobile: sidebar collapses to a top bar with a menu toggle.
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(
      page.getByRole("button", { name: "Open navigation menu" }),
    ).toBeVisible();
  });
});
