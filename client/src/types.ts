// client-only types
import type { VerbType, tenseNames, VerbDefinition } from "../../shared/types";

export interface QuizOptions {
    selectedTenses: tenseNames[],
    selectedVerbTypes: VerbType[], 
    displayScript: DisplayScript,
    furiganaOn: boolean,
}

export interface Question {
    verb: VerbDefinition,
    tense: tenseNames,
}

export type DisplayScript = "kanji" | "hiragana" | "romaji";
export type ResultStatus = "answering" | "checked";