import { useEffect, useState } from 'react'
import type { tenseNames, VerbResult, VerbType } from '../../shared/types.ts';
import { classLabels, tenseOrder } from '../data/labels.ts';
import type { DisplayScript } from './types.ts';

import { getVerbs } from "../hooks/fetchVerbs.ts";

import OptionsPanel from "../components/OptionsPanel.tsx";
import Quizzer from "../components/Quizzer.tsx";
import ConjugationHelpMenu from "../components/ConjugationHelpMenu.tsx";
import Footer from "../components/Footer.tsx";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allVerbs, setAllVerbs] = useState<VerbResult[]>([]);
  const [tenses, setTenses] = useState<Set<tenseNames>>(new Set(tenseOrder));
  const [classes, setClasses] = useState<Set<VerbType>>(new Set(classLabels.map(label => label.value)));
  const [display, setDisplay] = useState<DisplayScript>("kanji");
  const [furigana, setFurigana] = useState(false);


  useEffect(() => {
    const controller = new AbortController();
    getVerbs(controller).then((res) => {
      // needed because in dev, strictmode runs an effect twice
      // and cancels the first request
      if (controller.signal.aborted) return;
      setIsLoading(false);

      if (typeof res === "string") { // string denotes error message
        setError(res);
      }
      else {
        setAllVerbs(res);
      }
    });

    return () => { 
      controller.abort();
    }
  }, [])

  return (
    <>
      <h1>Katsuyo Dojo</h1>
      {isLoading && <p>Loading verbs...</p>}
      {error && <h2>Error loading verbs: {error}</h2>}
      {allVerbs.length > 0 && <>
        <Quizzer
          key={`${allVerbs.length}|${[...tenses].sort().join(",")}|${[...classes].sort().join(",")}`}
          verbs={allVerbs}
          options={{
            selectedTenses: [...tenses],
            selectedVerbTypes: [...classes],
            displayScript: display,
            furiganaOn: furigana,
          }}
        />
        <br />
        <OptionsPanel 
          selectedTenses={tenses}
          selectedClasses={classes}
          onTensesChange={setTenses}
          onClassesChange={setClasses}
          displayMode={display}
          onDisplayModeChange={setDisplay}
          furiganaMode={furigana}
          onFuriganaModeChange={setFurigana}
        />
      </>
      }
      { /* error message for if the API returns OK but there are no verbs in the result */
        error === null && allVerbs.length === 0 &&
        <p>Error: No verbs returned! Please try again later.</p>
      }

      <ConjugationHelpMenu />
      <Footer />
    </>
  )
}

export default App
