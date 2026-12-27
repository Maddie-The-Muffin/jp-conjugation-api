import { useState, useRef } from "react";

import type { VerbResult } from "../../shared/types"
import type { QuizOptions, Question, ResultStatus } from "../src/types";
import { fetchValidQuestions, fetchRandomQuestion } from "../lib/quiz.ts";
import VerbText from "../components/VerbText.tsx"; 

interface QuizzerProps {
    verbs: VerbResult[];
    options: QuizOptions;
}

function Quizzer({
    verbs,
    options,
}: QuizzerProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<ResultStatus>("answering");
    const [input, setInput] = useState("");
    const [correct, setCorrect] = useState(false);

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

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>): void => {
        // todo: check e.nativeEvent.isComposing for ime users
        
        e.preventDefault();
        if (status === "answering" && input === "")
            return;
        
        if (status === "answering") {
            console.log("Your answer was: " + input);
            if (curQuestion?.tense.verb === input || 
                curQuestion?.tense.verbHiragana === input ||
                curQuestion?.tense.verbRomaji === input
            )
            {
                setCorrect(true);
            }
            else {
                setCorrect(false);
            }
            
            setStatus("checked");
        }
        else { //status === "checked"
            setCurQuestion(() =>
                fetchRandomQuestion(
                    fetchValidQuestions(verbs, options.selectedVerbTypes, options.selectedTenses)
                ));
            setInput("");
            setStatus("answering");
            inputRef.current?.focus();
        }
    }

    return (
    <>
        
        {curQuestion ? <>
            <h2>Conjugate</h2>
            <VerbText
                verb={curQuestion.verb.verb}
                hiragana={curQuestion.verb.verbHiragana}
                romaji={curQuestion.verb.verbRomaji}
                currentScript={options.displayScript}
                furiganaOn={options.furiganaOn}
                />
            <h2>into {curQuestion.currentTense}</h2>

            <form onSubmit={handleSubmit}>
                <input 
                ref={inputRef}
                type="text"
                maxLength={50}
                required
                onChange={(e) => setInput(e.target.value)}
                readOnly={status === "checked"}
                value={input}
                />
                <button type="submit">{status === "answering" ? "Check" : "Next"}</button>
            </form>
            </>
            :
            <p>No valid questions found! Try a different selection of options.</p>
            // todo: put verb definition
            
        }
        { /* todo: decide how you want the correct answer to show
            in the same display font as the verb, or the same script the user typed in?
        */ }
        { status === "checked" && 
        <p>{correct ? "Correct!" : `The answer is ${curQuestion!.tense.verb}`}</p>}
    </>
    )
}

export default Quizzer;