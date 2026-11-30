import { type VerbDefinition, type Tenses, type TenseResult, type tenseNames } from "./format.ts";
import { getGodanNegTense, getPastNegTense, getGodanPastTense, getIchidanConjugation, teConverter, getNegTeTense, getMasuForms, getTaiForm, getGodanVolitional, getGodanCausative, getGodanPassive } from "../lib/tenseHelpers.ts";

// exception verbs besides suru and kuru to consider:
// iku, aru

/*
tense todo:
ba-form (conditional)
command
potential
*/

const pastEnding = "た";
const negativeEnding = "ない";

export function getTenses(verb: VerbDefinition): Tenses {
    return {
        past: getPastTense(verb),
        negative: getNegativeTense(verb),
        pastNegative: getPastNegativeTense(verb),
        te: getTeForm(verb),
        negativeTe: getNegativeTeForm(verb),
        volitional: getVolitionalForm(verb),
        politePresent: getPoliteForms(verb, "politePresent"),
        politePast: getPoliteForms(verb, "politePast"),
        politeNegative: getPoliteForms(verb, "politeNegative"),
        politePastNegative: getPoliteForms(verb, "politePastNegative"),
        politeVolitional: getPoliteForms(verb, "politeVolitional"),
        tai: getDesiderativeForm(verb),
        causative: getCausativeForm(verb),
        passive: getPassiveForm(verb),
        command: getCommandForm(verb),
        potential: getPotentialForm(verb),
        conditional: getConditionalForm(verb),
    }
}

function getPastTense(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return {tenses: {verb: "した", verbHiragana: "した", verbRomaji: "shita"}, error: null};
        else if (verb.verb === "来る") return {tenses: { verb: "来た", verbHiragana: "きた", verbRomaji: "kita" }, error: null};
        else {
            return {tenses: null, error: `Unknown irregular verb ${verb.verbRomaji}`};
        }
    }
    else if (verb.type === "godan") {
        if (verb.verb === "行く") return { tenses: { verb: "行った", verbHiragana: "いった", verbRomaji: "itta"}, error: null} // handle iku exception
        else {
            return getGodanPastTense(verb);
        }
    }
    else {
        return getIchidanConjugation(verb, pastEnding);
    }
}

function getNegativeTense(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return {tenses: {verb: "しない", verbHiragana: "しない", verbRomaji: "shinai"}, error: null};
        else if (verb.verb === "来る") return {tenses: { verb: "来ない", verbHiragana: "こない", verbRomaji: "konai" }, error: null};
        else {
            return {tenses: null, error: `Unknown irregular verb ${verb.verbRomaji}`};
        }
    }
    else if (verb.type === "godan") {
        if (verb.verb === "ある") return { tenses: { verb: "ない", verbHiragana: "ない", verbRomaji: "nai"}, error: null } // handle aru exception
        return getGodanNegTense(verb);
    }
    else {
        return getIchidanConjugation(verb, negativeEnding);
    } 
}

function getPastNegativeTense(verb: VerbDefinition): TenseResult {
    return getPastNegTense(getNegativeTense(verb));
}

function getTeForm(verb: VerbDefinition): TenseResult {
    return teConverter(getPastTense(verb)); // all japanese verbs conjugate the same in te form and past tense with the exception of their ending
}

function getNegativeTeForm(verb: VerbDefinition): TenseResult {
    return getNegTeTense(getNegativeTense(verb));
}

function getPoliteForms(verb: VerbDefinition, form: tenseNames): TenseResult {
    return getMasuForms(verb, form);
}

// desiderative = "want to"
function getDesiderativeForm(verb: VerbDefinition): TenseResult {
    return getTaiForm(verb);
}

function getVolitionalForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "しよう", verbHiragana: "しよう", verbRomaji: "shiyou"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来よう", verbHiragana: "こよう", verbRomaji: "koyou" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanVolitional(verb);
    }
    else {
        return getIchidanConjugation(verb, "よう")
    }
}

function getCausativeForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "させる", verbHiragana: "させる", verbRomaji: "saseru"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来させる", verbHiragana: "こさせる", verbRomaji: "kosaseru" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanCausative(verb);
    }
    else {
        return getIchidanConjugation(verb, "させる")
    }
}

function getPassiveForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "される", verbHiragana: "される", verbRomaji: "sareru"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来られる", verbHiragana: "こられる", verbRomaji: "korareru" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanPassive(verb);
    }
    else {
        return getIchidanConjugation(verb, "られる")
    }
}

function getCommandForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "しろ", verbHiragana: "しろ", verbRomaji: "shiro"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来い", verbHiragana: "こい", verbRomaji: "koi" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanPassive(verb);
    }
    else {
        if (verb.verb === "くれる") return { tenses: {verb: "くれ", verbHiragana: "くれ", verbRomaji: "kure"}, error: null }
        else return getIchidanConjugation(verb, "ろ")
    }
}

function getPotentialForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "出来る", verbHiragana: "できる", verbRomaji: "dekiru"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来られる", verbHiragana: "こられる", verbRomaji: "korareru" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanPassive(verb);
    }
    else {
        return getIchidanConjugation(verb, "られる")
    }
}

function getConditionalForm(verb: VerbDefinition): TenseResult {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return { tenses: {verb: "すれば", verbHiragana: "すれば", verbRomaji: "sureba"}, error: null }
        else if (verb.verb === "来る") return { tenses: { verb: "来れば", verbHiragana: "くれば", verbRomaji: "kureba" }, error: null }
        else return { tenses: null, error: `Unknown irregular verb ${verb.verb}` }
    }
    else if (verb.type === "godan") {
        return getGodanPassive(verb);
    }
    else {
        return getIchidanConjugation(verb, "れば")
    }
}   