import type { VerbResult } from "../../shared/types"
import type { QuizOptions } from "../src/types";

interface QuizzerProps {
    verbs: VerbResult[];
    options: QuizOptions;
}

function Quizzer({
    verbs,
    options,
}: QuizzerProps) {

    return (
    <>
        <p>Temp {verbs.length} {options.displayScript}</p>
    </>
    )
}

export default Quizzer;