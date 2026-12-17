import { useEffect, useState } from 'react'
import type { VerbResult } from '../../shared/types.ts';

import { getVerbs } from "../hooks/fetchVerbs.ts";

function App() {
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    const controller = new AbortController();
    getVerbs(controller).then((res) => {
      if (typeof res === "string") {
        setMessage(res);
      }
      else {
        setMessage(res.length.toString());
      }
    });

    return () => { 
      controller.abort();
    }
  }, [])
  
  return (
    <>
      <h1>{message}</h1>
    </>
  )
}

export default App
