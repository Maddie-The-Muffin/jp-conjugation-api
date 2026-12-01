import { type tenseNames, type TenseResult, type VerbDefinition } from "../src/format.ts";
import { hiraganaToRomaji } from "./hiraganaToRomaji.ts";

const godanPastTenses: Record<string, string> = {
    "う": "った",
    "る": "った",
    "つ": "った",
    "す": "した",
    "く": "いた",
    "ぐ": "いだ",
    "む": "んだ",
    "ぶ": "んだ",
    "ぬ": "んだ"
}

const godanNegativeTenses: Record<string, string> = {
    "う": "わない",
    "る": "らない",
    "つ": "たない",
    "す": "さない",
    "く": "かない",
    "ぐ": "がない",
    "む": "まない",
    "ぶ": "ばない",
    "ぬ": "なない"
}

const godanStems: Record<string, string> = {
    "う": "い",
    "る": "り",
    "つ": "ち",
    "す": "し",
    "く": "き",
    "ぐ": "ぎ",
    "む": "み",
    "ぶ": "び",
    "ぬ": "に"
}

const godanVolitional: Record<string, string> = {
    "う": "おう",
    "る": "ろう",
    "つ": "とう",
    "す": "そう",
    "く": "こう",
    "ぐ": "ごう",
    "む": "もう",
    "ぶ": "ぼう",
    "ぬ": "のう"
}

// godan verbs share a conjugation rule in both causative & passive forms
// in that their final kana shifts to the 'a' row (e.g. kakU -> kakAseru, kakAreru)
// 'u' only shifts to wa (iu -> iWAseru, iWAreru)
const godanCausativePassive: Record<string, string> = {
    "う": "わ",
    "る": "ら",
    "つ": "た",
    "す": "さ",
    "く": "か",
    "ぐ": "が",
    "む": "ま",
    "ぶ": "ば",
    "ぬ": "な"
}

// shared among command, potential, and conditional (ba)
const godanEEndings: Record<string, string> = {
    "う": "え",
    "る": "れ",
    "つ": "て",
    "す": "せ",
    "く": "け",
    "ぐ": "げ",
    "む": "め",
    "ぶ": "べ",
    "ぬ": "ね"
}

const concatEnding = (verb: string, verbHiragana: string, newEnding: string): TenseResult => {
    let newVerb = verb + newEnding;
    let newVerbHiragana = verbHiragana + newEnding;

    const newVerbRomaji = hiraganaToRomaji(newVerbHiragana);
    if (newVerbRomaji.error) {
        return {
            tenses: null,
            error: `There was an error with the romaji function: ${newVerbRomaji.error}`
        }
    }
    return {
        tenses: { verb: newVerb, verbHiragana: newVerbHiragana, verbRomaji: newVerbRomaji.result },
        error: null
    }
}


// Intended for verbs where we replace the last kana with a different ending (e.g. ichidan verb negative tense)
const getNewVerbEndings = (verb: VerbDefinition, ending: string): TenseResult => {
    const end = verb.verb.length - 1;
    const hiraganaEnd = verb.verbHiragana.length - 1;
    let newVerb: string = verb.verb.slice(0, end);
    let newVerbHiragana: string = verb.verbHiragana.slice(0, hiraganaEnd);
    return concatEnding(newVerb, newVerbHiragana, ending);
    
}

// Used for functions that take in a TenseResult instead of a VerbDefinition
const getNewVerbEndingsTR = (verb: TenseResult, ending: string): TenseResult => {
    if (verb.tenses === null || verb.error !== null)
        return verb;

    let newVerb = verb.tenses.verb.slice(0, verb.tenses.verb.length - 1);
    let newVerbHiragana = verb.tenses.verbHiragana.slice(0, verb.tenses.verbHiragana.length - 1);

    // add the negative ending to the verbs
    newVerb += ending;
    newVerbHiragana += ending;
    const newVerbRomaji = hiraganaToRomaji(newVerbHiragana);
    if (newVerbRomaji.error) {
        return {
            tenses: null,
            error: `There was an error with the romaji function: ${newVerbRomaji.error}`
        }
    }
    else {

        return {
            tenses: { verb: newVerb, verbHiragana: newVerbHiragana, verbRomaji: newVerbRomaji.result },
            error: null
        }
    }
}

// intended for basic ichidan conjugations where we chop off the ending and slap a new one onto it
export const getIchidanConjugation = (verb: VerbDefinition, ending: string): TenseResult => {
    return getNewVerbEndings(verb, ending);
}

export const getGodanPastTense = (verb: VerbDefinition): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const newEnding: string | undefined = godanPastTenses[end];

    if (newEnding === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }

    return getNewVerbEndings(verb, newEnding);
}

export const getGodanNegTense = (verb: VerbDefinition): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const newEnding: string | undefined = godanNegativeTenses[end];

    if (newEnding === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }

    return getNewVerbEndings(verb, newEnding);
}

// Because all japanese verbs share the same past-negative ending (ie ない -> なかった) we can just take the result of the negative tense
// and pass it into here. Hence why the argument is "TenseResult" and not "VerbDefinition" like the others.
export const getPastNegTense = (verb: TenseResult): TenseResult => {
    const negativeEnding = "かった"
    if (verb.tenses === null || verb.error !== null)
        return verb;

    // slice off the い from the verbs
    return getNewVerbEndingsTR(verb, negativeEnding);
}

export const teConverter = (verb: TenseResult): TenseResult => {
    if (verb.tenses === null || verb.error !== null)
        return verb;

    const oldEnding = verb.tenses.verb[verb.tenses.verb.length - 1];
    const newEnding = oldEnding === "た" ? "て" : oldEnding === "だ" ? "で" : "error"
    if (newEnding === "error") {
        return {
            tenses: null,
            error: `Unknown ending in past-to-te-form convertor: ${oldEnding}`
        }
    }
    return getNewVerbEndingsTR(verb, newEnding);
}

export const getNegTeTense = (verb: TenseResult): TenseResult => {
    const negativeEnding = "くて"
    if (verb.tenses === null || verb.error !== null)
        return verb;

    // slice off the い from the verbs
    return getNewVerbEndingsTR(verb, negativeEnding);
}

export const getVerbStem = (verb: VerbDefinition): TenseResult => {
    if (verb.type === "irregular") {
        if (verb.verb === "する") return {tenses: {verb: "し", verbHiragana: "し", verbRomaji: "shi"}, error: null};
        else if (verb.verb === "来る") return {tenses: { verb: "来", verbHiragana: "き", verbRomaji: "ki" }, error: null};
        else {
            return {tenses: null, error: `Unknown irregular verb ${verb.verbRomaji}`};
        }
    }
    else if (verb.type === "godan") {
        // todo: lots of irregular godan verbs here (e.g. gozaru, irassharu)

        const finalIdx = verb.verb.length - 1;
        const oldEnd = verb.verb[finalIdx];
        const newEnd: string | undefined = godanStems[oldEnd];
        if (newEnd === undefined)
            return { tenses: null, error: `Unidentified godan ending ${oldEnd}` }
        

        return getNewVerbEndings(verb, newEnd);
    }
    else {
        return getNewVerbEndings(verb, ""); // ichidan verb stem is just slicing off the ru so this is fine
    }
}

export const getMasuForms = (verb: VerbDefinition, form: tenseNames): TenseResult => {
    const verbStem = getVerbStem(verb);
    if (verbStem.tenses === null || verbStem.error !== null)
        return verbStem;
    switch (form) {
        case "politePresent":
            return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "ます")
        case "politePast":
            return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "ました")
        case "politeNegative":
            return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "ません")
        case "politePastNegative":
            return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "ませんでした")
        case "politeVolitional":
            return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "ましょう")
        default:
            return { tenses: null, error: `Unknown polite form ${form}` }
    }
}

export const getTaiForm = (verb: VerbDefinition): TenseResult => {
    const verbStem = getVerbStem(verb);
    if (verbStem.tenses === null || verbStem.error !== null)
        return verbStem;

    return concatEnding(verbStem.tenses.verb, verbStem.tenses.verbHiragana, "たい");
}

export const getGodanVolitional = (verb: VerbDefinition): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const newEnding: string | undefined = godanVolitional[end];

    if (newEnding === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }

    return getNewVerbEndings(verb, newEnding);
}

export const getGodanCausative = (verb: VerbDefinition): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const aStem: string | undefined = godanCausativePassive[end];

    if (aStem === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }

    const newEnding: string = aStem + "せる";

    return getNewVerbEndings(verb, newEnding);
}

export const getGodanPassive = (verb: VerbDefinition): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const aStem: string | undefined = godanCausativePassive[end];

    if (aStem === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }
    
    const newEnding: string = aStem + "れる";
    return getNewVerbEndings(verb, newEnding);
}

// Get the versions of godan verbs that are shared across command, potential, and conditional (ba) form
export const getGodanEForms = (verb: VerbDefinition, tense: tenseNames): TenseResult => {
    const finalIdx = verb.verb.length - 1;
    const end = verb.verb[finalIdx]; // get the verb ending
    const eStem: string | undefined = godanEEndings[end];

    if (eStem === undefined)
        return { tenses: null, error: `Undefined verb ending ${end}` }
    
    switch (tense) {
        case ("command"):
            return getNewVerbEndings(verb, eStem);
        case ("potential"):
            return getNewVerbEndings(verb, eStem + "る");
        case ("conditional"):
            return getNewVerbEndings(verb, eStem + "ば")
        default:
            return { tenses: null, error: `Bad tense passed: ${tense}. This function only accepts "command", "potential", and "conditional".` }
    }
}