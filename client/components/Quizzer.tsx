import { useState } from "react";

import type { VerbResult } from "../../shared/types"
import type { QuizOptions, Question, ResultStatus } from "../src/types";
import { fetchValidQuestions, fetchRandomQuestion } from "../lib/quiz.ts";

interface QuizzerProps {
    verbs: VerbResult[];
    options: QuizOptions;
}

function Quizzer({
    verbs,
    options,
}: QuizzerProps) {
    const [status, setStatus] = useState<ResultStatus>("answering");
    const [input, setInput] = useState("");

    const [curQuestion, setCurQuestion] = useState<Question | null>(() =>
        fetchRandomQuestion(
            fetchValidQuestions(verbs, options.selectedVerbTypes, options.selectedTenses)
        )
    );

    const getDisplayVerb = (): string => {
        console.log("option: " + options.displayScript);
        if (curQuestion !== null) {
            if (options.displayScript === "kanji")
                return curQuestion.verb.verb;
            else if (options.displayScript === "hiragana")
                return curQuestion.verb.verbHiragana;
            else
                return curQuestion.verb.verbRomaji;
        }
        else
            return ""; // this should never show, because when curQuestion is null a note is printed on the page instead
    }

    return (
    <>
        
        {curQuestion ? <>
            <h2>Conjugate {getDisplayVerb()} into {curQuestion.currentTense}</h2>

            <form>

            </form>
            </>
            :
            <p>No valid questions found! Try a different selection of options.</p>
            // todo: put verb definition
        }
    </>
    )
}

export default Quizzer;