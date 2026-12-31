import { Fragment } from 'react';

import type { tenseNames, VerbType } from '../../shared/types.ts';
import { classLabels, tenseLabels, tenseOrder, displayLabels } from '../data/labels.ts';
import type { DisplayScript } from '../src/types.ts';

interface OptionsPanelProps {
    selectedTenses: Set<tenseNames>;
    selectedClasses: Set<VerbType>;
    onTensesChange: (next: Set<tenseNames>) => void;
    onClassesChange: (next: Set<VerbType>) => void;
    displayMode: DisplayScript;
    onDisplayModeChange: (next: DisplayScript) => void;
    furiganaMode: boolean,
    onFuriganaModeChange: (next: boolean) => void;
}



function OptionsPanel({ 
    selectedTenses, 
    selectedClasses, 
    onTensesChange, 
    onClassesChange,
    displayMode,
    onDisplayModeChange,
    furiganaMode,
    onFuriganaModeChange
}: OptionsPanelProps) {

    function toggleTense(name: tenseNames) {
        const next = new Set(selectedTenses);
        if (next.has(name))
            next.delete(name);
        else
            next.add(name);

        onTensesChange(next);
    }

    function toggleClasses(name: VerbType) {
        const next = new Set(selectedClasses);
        if (next.has(name))
            next.delete(name);
        else
            next.add(name);

        onClassesChange(next);
    }

    const radioName = "display";

    return (
    <>
        <fieldset>
            <legend>Select verb types:</legend>

            {classLabels.map(cl => (
                <Fragment key={cl.value}>
                    <label>
                        <input 
                        type="checkbox"
                        checked={selectedClasses.has(cl.value)}
                        onChange={() => toggleClasses(cl.value)}
                        />
                        {cl.label}
                    </label>
                    <br />
                </Fragment>
            ))}

            
            {selectedClasses.size < 1 && <p>Please select at least 1 verb class.</p>}
            <br />
            <legend>Select conjugations:</legend>
            {tenseOrder.map(tl => (
                <Fragment key={tl}>
                    <label key={tl}>
                        <input 
                        type="checkbox"
                        checked={selectedTenses.has(tl)}
                        onChange={() => toggleTense(tl)}
                        />
                        {tenseLabels[tl]}
                    </label>
                    <br />
                </Fragment>
            ))}
            {selectedTenses.size < 1 && <p>Please select at least 1 conjugation type.</p>}

        </fieldset>
        <br />
        
        <fieldset>
            <legend>Select the display script:</legend>
            {displayLabels.map(label => (
                    <label key={label.value}>
                        <input 
                          type="radio"
                          name={radioName}
                          checked={displayMode === label.value}
                          onChange={() => onDisplayModeChange(label.value)}
                        />
                    {label.label}
                    </label>
            ))}
            <br />

            <label >
                <input 
                    type="checkbox"
                    checked={furiganaMode}
                    onChange={() => onFuriganaModeChange(!furiganaMode)}
                    disabled={displayMode !== "kanji"}
                />
                Show furigana?
            </label>
            
        </fieldset>
    </>
    )
}

export default OptionsPanel;