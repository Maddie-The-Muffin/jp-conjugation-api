import { test, expect } from "@playwright/test"
import { TestIchidanVerb, TestGodanVerb } from "../src/test/verbs.ts"
import { tenseLabels } from "../data/labels.ts";
import type { tenseNames } from "../../shared/types.ts";

test.beforeEach( async ({ page }) => {
    await page.route("**/quiz/verbs", route => route.fulfill({
        json: [TestIchidanVerb, TestGodanVerb] // miru, hashiru
    }));
    await page.goto("/");
})

test("Question changes on class switch", async ({ page }) => {
    // checkbox existence test
    await expect(page.getByRole("checkbox", { name: "ichidan" })).toBeVisible();

    // uncheck ichidan; expect godan verb to show up
    await page.getByRole("checkbox", { name: "ichidan" }).uncheck();
    await expect(page.getByRole("heading", { name: TestGodanVerb.verb })).toBeVisible();

    // check ichidan, uncheck godan; expect ichidan verb to show up
    await page.getByRole("checkbox", { name: "ichidan" }).check();
    await page.getByRole("checkbox", { name: "godan" }).uncheck();
    await expect(page.getByRole("heading", { name: TestIchidanVerb.verb })).toBeVisible();
})

test("Furigana checkbox is enabled by default and disabled when switching to hiragana", async ({ page }) => {
    const furiganaLabel = "Show furigana?";
    
    // enabled on first visit
    await expect(page.getByRole("checkbox", { name: furiganaLabel })).toBeEnabled();

    // select hiragana and expect furigana checkbox to be disabled
    await page.getByRole("radio", { name: "hiragana" }).check();
    await expect(page.getByRole("checkbox", { name: furiganaLabel })).toBeDisabled();
})

test("Conjugation help popup appears and disappears", async({ page }) => {
    const tense: tenseNames = "tai";
    const label = tenseLabels[tense];

    // open dialog
    await page.getByRole("button", { name: "Conjugation guide" }).click();
    await page.getByRole("button", { name: label }).click();
    await expect(page.getByRole("dialog", { name: label })).toBeVisible();

    // close dialog
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: label })).toBeHidden();
})