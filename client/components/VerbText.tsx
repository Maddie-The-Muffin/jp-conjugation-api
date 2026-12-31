import type { DisplayScript } from "../src/types.ts";

interface VerbTextProps {
    verb: string,
    hiragana: string,
    romaji: string,
    currentScript: DisplayScript,
    furiganaOn: boolean,
}

function VerbText({
    verb,
    hiragana,
    romaji,
    currentScript,
    furiganaOn
}: VerbTextProps) {
    return (
        <>
        {
            /*
            if current script is kanji:
                if furigana is on, display verb with ruby text
                else display plain kanji
            else if current script is hiragana, display verb in hiragana
            else display verb in romaji
            */
            currentScript === "kanji" ?
                furiganaOn && verb !== hiragana ? <ruby>{verb} <rp>(</rp><rt>{hiragana}</rt> <rp>)</rp></ruby> : <h2>{verb}</h2>
            : currentScript === "hiragana" ? <h2>{hiragana}</h2> :
            <h2>{romaji}</h2>
        }
        </>
    )
}

export default VerbText;