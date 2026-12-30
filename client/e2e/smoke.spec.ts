import { test, expect } from "@playwright/test";

test("Page loads with a question", async ({ page }) => {
    await page.goto("/");
    // header
    await expect(page.getByRole("heading", { name: "Katsuyo Dojo" })).toBeVisible();
    // question
    await expect(page.getByRole("heading", { name: "Conjugate" })).toBeVisible();

    // answer input
    await expect(page.getByRole("textbox")).toBeVisible();

    // footer
    await expect(page.getByRole("contentinfo")).toBeVisible();
})