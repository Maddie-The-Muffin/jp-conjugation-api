import type { VerbResult } from "../../shared/types"
import type { QuizOptions } from "../src/types";
import { fetchValidQuestions, fetchRandomQuestion } from "../lib/quiz.ts";

interface QuizzerProps {
    verbs: VerbResult[];
    options: QuizOptions;
}

function Quizzer({
    verbs,
    options,
}: QuizzerProps) {

    const validQuestions = fetchValidQuestions(verbs, options.selectedVerbTypes, options.selectedTenses);
    console.log("valid questions: " + validQuestions.length);

    const curQuestion = fetchRandomQuestion(validQuestions);
    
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
        
        {curQuestion ? 
            <h2>Conjugate {getDisplayVerb()} into {curQuestion.currentTense}</h2>
            :
            <p>No valid questions found</p>
            // todo: put verb definition
        }
    </>
    )
}

export default Quizzer;