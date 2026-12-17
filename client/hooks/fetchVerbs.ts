import type { VerbResult } from "../../shared/types.ts";

export async function getVerbs(controller: AbortController): Promise<VerbResult[] | string> {
    try {
        const res = await fetch("/quiz/verbs", {signal: controller.signal});
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const allVerbs: VerbResult[] = await res.json();
        return allVerbs;
    }
    catch (err) {
        return err instanceof Error ? err.message : "Unknown error";
    }
}