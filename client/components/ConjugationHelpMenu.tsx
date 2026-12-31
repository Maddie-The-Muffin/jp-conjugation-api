import { useState } from "react";

import Dialog from "./Dialog";
import { conjugationRules } from "../data/conjugationInfo.ts";
import { tenseOrder, tenseLabels } from "../data/labels.ts"
import type { tenseNames } from "../../shared/types.ts";

function ConjugationHelpMenu() {
    const [isExpanded, setIsExpanded] = useState(false)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [curConjugation, setCurConjugation] = useState<tenseNames>("past")

    function onOptionClicked(tense: tenseNames) {
        setDialogOpen(true);
        setCurConjugation(tense);
    }

    return (
        <>
            <button aria-expanded={isExpanded} onClick={() => setIsExpanded(prev => !prev)}>
                Conjugation guide
            </button>
            <div hidden={!isExpanded}>
                <ul>
                    { tenseOrder.map((t) => 
                        <li key={t + " guide"}>
                            <button onClick={() => onOptionClicked(t)}>{tenseLabels[t]}</button>
                        </li>
                    ) }
                </ul>
            </div>

            { dialogOpen && <Dialog onClose={() => setDialogOpen(false)} title={tenseLabels[curConjugation]} children={conjugationRules[curConjugation]} /> }
        </>
    )
}

export default ConjugationHelpMenu;