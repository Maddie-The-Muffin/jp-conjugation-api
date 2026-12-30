// client-only types
import type { VerbType, tenseNames, VerbDefinition, TenseInfo } from "../../shared/types.ts";

export interface QuizOptions {
    selectedTenses: tenseNames[],
    selectedVerbTypes: VerbType[], 
    displayScript: DisplayScript,
    furiganaOn: boolean,
}

export interface Question {
    verb: VerbDefinition,
    tense: TenseInfo,
    currentTense: tenseNames,
}

export type DisplayScript = "kanji" | "hiragana" | "romaji";
export type ResultStatus = "answering" | "checked";