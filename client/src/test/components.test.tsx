import { describe, expect, test } from "vitest"
import { render, screen } from "@testing-library/react"
import { tenseLabels } from "../../data/labels"
import userEvent from "@testing-library/user-event"
import VerbText from "../../components/VerbText"
import ConjugationHelpMenu from "../../components/ConjugationHelpMenu"

describe("VerbText", () => {
    test("shows furigana above the kanji in kanji mode with furigana on", () => {
        // Arrange: render the component into a fake page (jsdom), passing fixtures as props
        const { container } = render(
            <VerbText verb="見る" hiragana="みる" romaji="miru" currentScript="kanji" furiganaOn={true} />
        );

        // Assert: check what ended up on the page.
        // <ruby> has no role or label to query by, so this falls back to a CSS selector
        expect(container.querySelector("ruby")).toBeInTheDocument();
        expect(screen.getByText("みる")).toBeInTheDocument();
    })

    test("shows plain kanji in kanji mode with furigana off", () => {
        const { container } = render(
            <VerbText verb="見る" hiragana="みる" romaji="miru" currentScript="kanji" furiganaOn={false} />
        );

        expect(screen.getByRole("heading", { name: "見る" })).toBeInTheDocument();
        expect(container.querySelector("ruby")).not.toBeInTheDocument();
    })

    test("shows only hiragana in hiragana mode, even with furigana on", () => {
        const { container } = render(
            <VerbText verb="見る" hiragana="みる" romaji="miru" currentScript="hiragana" furiganaOn={true} />
        );

        expect(screen.getByRole("heading", { name: "みる" })).toBeInTheDocument();
        expect(container.querySelector("ruby")).not.toBeInTheDocument();
    })
})

describe("ConjugationHelpMenu", () => {
    test("starts off in a folded state", () => {
        const { container } = render(
            <ConjugationHelpMenu />
        );

        expect(container.querySelector("div")).not.toBeVisible();
    })

    test("unfolds (becomes visible) when a user clicks on it", async () => {
        const user = userEvent.setup();
        const { container } = render(
            <ConjugationHelpMenu />
        );

        await user.click(screen.getByRole("button", { name: "Conjugation guide" }))

        expect(container.querySelector("div")).toBeVisible();
    })

    test("dialog is not open immediately on render", () => {
        render(
            <ConjugationHelpMenu />
        );

        const buttonLabel = tenseLabels["negative"];

        expect(screen.queryByRole("dialog", { name: buttonLabel })).not.toBeInTheDocument();
    })

    test("displays dialog on button click", async () => {
        const user = userEvent.setup();
        render(
            <ConjugationHelpMenu />
        );

        const buttonLabel = tenseLabels["negative"];

        await user.click(screen.getByRole("button", { name: "Conjugation guide" }));

        await user.click(screen.getByRole("button", { name: buttonLabel }));

        expect(screen.getByRole("dialog", { name: buttonLabel })).toBeInTheDocument();
    })

    test("closes dialog when 'Close' is pressed", async () => {
        const user = userEvent.setup();
        render(
            <ConjugationHelpMenu />
        );

        const buttonLabel = tenseLabels["negative"];

        await user.click(screen.getByRole("button", { name: "Conjugation guide" }));

        await user.click(screen.getByRole("button", { name: buttonLabel }));

        await user.click(screen.getByRole("button", { name: "Close" }));

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    })
})