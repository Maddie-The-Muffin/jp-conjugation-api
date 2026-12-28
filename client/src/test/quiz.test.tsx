import { assert, describe, expect, test } from "vitest"
import { checkAnswer, fetchRandomQuestion, fetchValidQuestions } from "../../lib/quiz"
import type { Question } from "../types"
import { fakeNullTense, TestVerbs } from "./verbs"
import type { tenseNames, VerbType } from "../../../shared/types"

const testQuestionPast: Question = {
    verb: {
        verb: "食べる",
        verbHiragana: "たべる",
        verbRomaji: "taberu",
        definition: "to eat",
        type: "ichidan",
    },
    tense: {
        verb: "食べた",
        verbHiragana: "たべた",
        verbRomaji: "tabeta"
    },
    currentTense: "past"
}

describe("lib/quiz.ts tests", () => {
    test("fetchValidQuestions respects selected tenses and classes", () => {
        const selectedClasses: VerbType[] = [ "godan" ];
        const selectedTenses: tenseNames[] = [ "command", "causative", "negativeTe", "politePast" ]
        const questionPool = fetchValidQuestions(TestVerbs, selectedClasses, selectedTenses);

        expect(questionPool.length, "Question pool should not be empty").toBeGreaterThan(0);

        let allValid = true;
        questionPool.forEach(q => {
            // if the current question's tense does not match the desired tenses
            // OR if the current question's verb's class does not match the desired classes
            // then the question should not be in the pool
            if (!selectedTenses.includes(q.currentTense) || !selectedClasses.includes(q.verb.type))
                allValid = false;
        })

        assert(allValid, "All questions in the pool should match the passed-in criteria");
    })

    test("fetchValidQuestions should not return any null tenses", () => {
        const selectedClasses: VerbType[] = [ "ichidan", "godan", "irregular" ]
        const selectedTenses: tenseNames[] = [ "past", "negative" ]
        const questionPool = fetchValidQuestions([...TestVerbs, fakeNullTense], selectedClasses, selectedTenses);

        expect(questionPool.length, "Question pool should not be empty").toBeGreaterThan(0);

        let noNull = true;
        questionPool.forEach(q => {
            if (q.tense === null)
                noNull = false;
        })

        assert(noNull, "All questions in the pool should have extant tenses");
    })


    test("fetchRandomQuestion returns null for an empty pool", () => {
        const res = fetchRandomQuestion([]);
        expect(res, "fetchRandomQuestion should return null for an empty pool").toBeNull();
    })

    // TODO: when the code is added to avoid printing duplicates (if the program can avoid it)
    // add the test here

    describe("Answer checks", () => {
        test("checkAnswer returns false for null input", () => {
            const ans = checkAnswer(null, testQuestionPast.tense);
            expect(ans).toBeFalsy();
        })

        test("checkAnswer returns false for whitespace input", () => {
            const ans = checkAnswer("      ", testQuestionPast.tense);
            expect(ans).toBeFalsy();
        })

        test("checkAnswer returns false for incorrect answer", () => {
            const ans = checkAnswer("beef", testQuestionPast.tense);
            expect(ans).toBeFalsy();
        })

        test("checkAnswer returns true for answer in kanji", () => {
            const ans = checkAnswer("食べた", testQuestionPast.tense);
            expect(ans).toBeTruthy();
        })

        test("checkAnswer returns true for answer in hiragana", () => {
            const ans = checkAnswer("たべた", testQuestionPast.tense);
            expect(ans).toBeTruthy();
        })

        test("checkAnswer returns true for answer in romaji", () => {
            const ans = checkAnswer("tabeta", testQuestionPast.tense);
            expect(ans).toBeTruthy();
        })

        test("checkAnswer returns true for correct answer with whitespace", () => {
            const ans = checkAnswer("  tabeta    ", testQuestionPast.tense);
            expect(ans).toBeTruthy();
        })
        test("checkAnswer returns true for correct answer with full width characters", () => {
            const ans = checkAnswer("ｔａｂｅｔａ", testQuestionPast.tense);
            expect(ans).toBeTruthy();
        })
    })
})