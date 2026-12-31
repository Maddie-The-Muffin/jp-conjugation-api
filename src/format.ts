import { getTenses } from "./tenses.ts";
import type { VerbType, VerbResult, VerbDefinition } from "../shared/types.ts";

export interface VerbSchema {
    verb: string,
    verbhiragana: string,
    verbromaji: string,
    definition: string,
    type: VerbType
}

export type VerbSearchResult = { verbs: VerbResult[] }

export function toVerbQueryResult(r: VerbSchema): VerbDefinition {
    return {
            verb: r.verb,
            verbHiragana: r.verbhiragana,
            verbRomaji: r.verbromaji,
            definition: r.definition,
            type: r.type
        }
}

export function toVerbFinalResult(v: VerbDefinition): VerbResult {
    return {
        ...v,
        tenses: getTenses(v)
    }
}