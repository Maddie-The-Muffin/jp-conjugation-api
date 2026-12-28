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
  const [message, setMessage] = useState("Loading...");
  const [allVerbs, setAllVerbs] = useState<VerbResult[]>([]);
  const [tenses, setTenses] = useState<Set<tenseNames>>(new Set(tenseOrder));
  const [classes, setClasses] = useState<Set<VerbType>>(new Set(classLabels.map(label => label.value)));
  const [display, setDisplay] = useState<DisplayScript>("kanji");
  const [furigana, setFurigana] = useState(false);


  useEffect(() => {
    const controller = new AbortController();
    getVerbs(controller).then((res) => {
      if (typeof res === "string") { // string denotes error message
        setMessage(res);
      }
      else {
        setMessage(res.length.toString());
        setAllVerbs(res);
      }
    });

    return () => { 
      controller.abort();
    }
  }, [])

  console.log(display);

  return (
    <>
      <h1>Katsuyo Dojo</h1>
      <h2>{allVerbs.length > 0 ? allVerbs.length : "Error loading verbs: " + message}</h2>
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

      <ConjugationHelpMenu />
      <Footer />
    </>
  )
}

export default App
