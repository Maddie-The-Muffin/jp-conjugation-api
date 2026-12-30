import type { tenseNames, VerbType } from "../../shared/types.ts";
import type { DisplayScript } from "../src/types.ts";

export const tenseLabels: Record<tenseNames, string> = {
    past: "Past",
    negative: "Negative",
    pastNegative: "Past Negative",
    volitional: "Volitional",
    politePresent: "Polite Present",
    politePast: "Polite Past",
    politeNegative: "Polite Negative",
    politePastNegative: "Polite Past Negative",
    politeVolitional: "Polite Volitional",
    te: "Te-Form",
    negativeTe: "Negative Te-Form",
    potential: "Potential",
    causative: "Causative",
    passive: "Passive",
    tai: "Tai-Form (\"Want To\")",
    command: "Command",
    conditional: "Conditional (Ba)"
}

// Ordered array of tense names for UI display
export const tenseOrder: tenseNames[] = [
    "past", "negative", "pastNegative", "command", "volitional", "politePresent", "politePast",
    "politeNegative", "politePastNegative", "politeVolitional", 
    "te", "negativeTe", "potential", "causative", "passive", "tai", "conditional"
]

export const classLabels: {value: VerbType, label: string}[] = 
[    
    { value: "godan", label: "Godan" },
    { value: "ichidan", label: "Ichidan" },
    { value: "irregular", label: "Suru & Kuru" }, 
]

export const displayLabels: { value: DisplayScript, label: string }[] = [
    { value: "kanji", label: "Kanji" },
    { value: "hiragana", label: "Hiragana" },
    { value: "romaji", label: "Romaji" }
]
