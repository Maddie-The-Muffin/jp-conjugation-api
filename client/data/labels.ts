import type { tenseNames, VerbType } from "../../shared/types";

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

export const classLabels: Record<VerbType, string> = {
    godan: "Godan",
    ichidan: "Ichidan",
    irregular: "Suru & Kuru"
}