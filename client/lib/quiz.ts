import type { TenseInfo, tenseNames, VerbResult, VerbType } from "../../shared/types.ts";
import type { Question } from "../src/types.ts"

export function fetchValidQuestions(allVerbs: VerbResult[], verbClasses: VerbType[], tenses: tenseNames[]): 
    Question[]
{
    const questions: Question[] = [];

    allVerbs.forEach((verb) => {
        if (verbClasses.includes(verb.type)) {
            tenses.forEach(t => {
                if (verb.tenses[t].tenses !== null)
                {
                    questions.push({
                        verb: verb,
                        tense: verb.tenses[t].tenses!,
                        currentTense: t,
                    })
                }
            })
            
        }
    })

    return questions;
}

// todo: avoid duplicate questions
export function fetchRandomQuestion(questions: Question[]): Question | null {
    if (questions.length === 0) return null;
    else {
        const rand = Math.floor(Math.random() * questions.length);
        return questions[rand];
    }
}

export function checkAnswer(input: string | null, answer: TenseInfo): boolean {
    if (!input?.trim()) return false; // null or whitespace check
    const noWhitespace = input.trim();
    let normalizedInput = noWhitespace.normalize("NFKC");
    normalizedInput = normalizedInput.toLowerCase();


    return normalizedInput === answer.verb || normalizedInput === answer.verbHiragana
        || normalizedInput === answer.verbRomaji;
}