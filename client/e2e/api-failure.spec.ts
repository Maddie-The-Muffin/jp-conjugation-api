import { test, expect } from "@playwright/test"

test.beforeEach(async ({ page }) => {
    await page.route("**/quiz/verbs", route => route.fulfill({
        status: 500,
    }));
})

test("Shows error message on API failure", async({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Request failed: 500")).toBeVisible();
})