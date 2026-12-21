import { classLabels, tenseLabels, tenseOrder } from '../data/labels.ts';

interface OptionsPanelProps {
    selectedTenses: Set<string>;
    selectedClasses: Set<string>;
    onTensesChange: (next: Set<string>) => void;
    onClassesChange: (next: Set<string>) => void;
}



function OptionsPanel({ 
    selectedTenses, 
    selectedClasses, 
    onTensesChange, 
    onClassesChange
}: OptionsPanelProps) {

    function toggleTense(name: string) {
        const next = new Set(selectedTenses);
        if (next.has(name))
            next.delete(name);
        else
            next.add(name);

        onTensesChange(next);
    }

    function toggleClasses(name: string) {
        const next = new Set(selectedClasses);
        if (next.has(name))
            next.delete(name);
        else
            next.add(name);

        onClassesChange(next);
    }

    return (
    <>
        <fieldset>
            <legend>Select verb types:</legend>

            {classLabels.map(cl => (
                <>
                <label key={cl.label}>
                    <input 
                      type="checkbox"
                      checked={selectedClasses.has(cl.label)}
                      onChange={() => toggleClasses(cl.label)}
                    />
                    {cl.label}
                </label>
                <br />
                </>
            ))}

            
            {selectedClasses.size < 1 && <p>Please select at least 1 verb class.</p>}
            <br />
            <legend>Select conjugations:</legend>
            {tenseOrder.map(tl => (
                <>
                <label key={tl}>
                    <input 
                      type="checkbox"
                      checked={selectedTenses.has(tl)}
                      onChange={() => toggleTense(tl)}
                    />
                    {tenseLabels[tl]}
                </label>
                <br />
                </>
            ))}
            {selectedTenses.size < 1 && <p>Please select at least 1 conjugation type.</p>}

        </fieldset>
    </>
    )
}

export default OptionsPanel;