import { test, expect } from "@playwright/test"
import { TestVerbs } from "../src/test/verbs.ts"
import { tenseLabels, tenseOrder } from "../data/labels.ts";
import type { tenseNames } from "../../shared/types.ts";

const chosenTense: tenseNames = "past";
const answer = TestVerbs[0].tenses[chosenTense].tenses!;

test.beforeEach( async ({ page }) => {
    await page.route("**/quiz/verbs", route => route.fulfill({
        json: [TestVerbs[0]]
    }));
    await page.goto("/");

    for (const t of tenseOrder) {
        if (t !== chosenTense)
            await page.getByRole("checkbox", { name: tenseLabels[t], exact: true }).uncheck();
    }
})

test("Quiz recognizes correct answer", async({page}) => {
    await expect(page.getByRole("heading", { name: "into past", exact: true })).toBeVisible();

    // submit correct answer and expect the "correct!" text and "next" button to show
    await page.getByRole("textbox").fill(answer.verbRomaji);
    await page.getByRole("button", { name: "Check" }).click();
    await expect(page.getByText("Correct!")).toBeVisible();
    await expect(page.getByRole("button", { name: "Next" })).toBeVisible();

    // make sure textbox is empty and ready for input after proceeding to the next question
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("textbox")).toHaveValue("");
    await expect(page.getByRole("textbox")).toBeEditable();
    await expect(page.getByRole("textbox")).toBeFocused();
});

test("Quiz recognizes incorrect answer", async({page}) => {
    await expect(page.getByRole("heading", { name: "into past", exact: true })).toBeVisible();

    await page.getByRole("textbox").fill("asdjf");
    await page.getByRole("button", { name: "Check" }).click();
    await expect(page.getByText(`The answer is ${answer.verb}`)).toBeVisible();
});