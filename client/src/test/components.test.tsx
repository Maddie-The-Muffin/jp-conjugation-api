import { describe, expect, test, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { classLabels, tenseLabels, tenseOrder } from "../../data/labels"
import userEvent from "@testing-library/user-event"
import { TestVerbs } from "./verbs"

// components
import App from "../App"
import VerbText from "../../components/VerbText"
import ConjugationHelpMenu from "../../components/ConjugationHelpMenu"
import Quizzer from "../../components/Quizzer"
import { type tenseNames } from "../../../shared/types"
import type { QuizOptions } from "../types"
import OptionsPanel from "../../components/OptionsPanel"

describe("Quizzer", () => {
    
    const testVerb = TestVerbs[0];
    const curTense: tenseNames = "politePresent"
    const correctAnswer = testVerb.tenses[curTense].tenses!.verb;

    const quizOptions: QuizOptions = {
        selectedTenses: [curTense],
        selectedVerbTypes: ["godan", "ichidan", "irregular"], // all verb types
        displayScript: "kanji", // default
        furiganaOn: true, // default
    }

    test("shows 'Correct' on correct answer", async () => {
        const user = userEvent.setup();
        render(
            <Quizzer verbs={[testVerb]} options={quizOptions} />
        )

        await user.type(screen.getByRole("textbox"), correctAnswer);
        await user.click(screen.getByRole("button", { name: "Check" }));

        expect(screen.getByText("Correct!")).toBeInTheDocument();
    })

    test("shows 'Incorrect' on incorrect answer", async () => {
        const user = userEvent.setup();
        render(
            <Quizzer verbs={[testVerb]} options={quizOptions} />
        )

        await user.type(screen.getByRole("textbox"), "asdf");
        await user.click(screen.getByRole("button", { name: "Check" }));

        // the "incorrect" element also displays the correct answer
        // so turn off the exact matching
        expect(screen.getByText("Incorrect", {exact: false})).toBeInTheDocument();
    })
})

// for App in the next test
vi.mock("../../hooks/fetchVerbs.ts", () => ({
    getVerbs: () => Promise.resolve(TestVerbs)
}))

describe("OptionsPanel", () => {
    test("all options are checked by default", async () => {
        render(<App />);

        const group = await screen.findByRole("group", { name: "Select verb types:" });
        const checkboxes = within(group).getAllByRole("checkbox");
        
        // check total amount of checkboxes
        expect(checkboxes).toHaveLength(classLabels.length + tenseOrder.length);
        checkboxes.forEach(box => expect(box).toBeChecked());


    })

    test("unchecking every checkbox shows error messages", () => {
        render(<OptionsPanel 
            selectedTenses={new Set()}  
            selectedClasses={new Set()}
            displayMode="kanji"
            furiganaMode={true}
            onTensesChange={vi.fn()}
            onClassesChange={vi.fn()}
            onDisplayModeChange={vi.fn()}
            onFuriganaModeChange={vi.fn()}
        />);

        expect(screen.getByText("Please select at least 1 verb class", {exact: false})).toBeInTheDocument();
        expect(screen.getByText("Please select at least 1 conjugation", {exact: false})).toBeInTheDocument();
    })

    test("furigana checkbox is disabled in hiragana mode", () => {
        render(<OptionsPanel 
            selectedTenses={new Set()}  
            selectedClasses={new Set()}
            displayMode="hiragana"
            furiganaMode={true}
            onTensesChange={vi.fn()}
            onClassesChange={vi.fn()}
            onDisplayModeChange={vi.fn()}
            onFuriganaModeChange={vi.fn()}
        />);
        
        expect(screen.getByRole("checkbox", { name: "Show furigana?" })).toBeDisabled();
    })
})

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