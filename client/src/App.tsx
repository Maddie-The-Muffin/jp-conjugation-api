import { useEffect, useState } from 'react'
import type { VerbResult } from '../../shared/types.ts';
import { classLabels, tenseOrder } from '../data/labels.ts';
import type { DisplayScript } from './types.ts';

import { getVerbs } from "../hooks/fetchVerbs.ts";

import OptionsPanel from "../components/OptionsPanel.tsx";

function App() {
  const [message, setMessage] = useState("Loading...");
  const [allVerbs, setAllVerbs] = useState<VerbResult[]>([]);
  const [tenses, setTenses] = useState<Set<string>>(new Set(tenseOrder));
  const [classes, setClasses] = useState<Set<string>>(new Set(classLabels.map(label => label.label)));
  const [display, setDisplay] = useState<DisplayScript>("kanji");
  const [furigana, setFurigana] = useState(false);


  useEffect(() => {
    const controller = new AbortController();
    getVerbs(controller).then((res) => {
      if (typeof res === "string") {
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

  return (
    <>
      <h1>{allVerbs != null ? allVerbs.length : "oh no " + message}</h1>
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
  )
}

export default App
