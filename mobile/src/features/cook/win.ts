import type { Finished } from "@/core/index.ts";

/** What the drink that was just finished earned. Kept in memory only: after a restart the finish screen has nothing to celebrate. */
let last: Finished | null = null;
export const keepWin = (f: Finished): void => { last = f; };
export const winFor = (t: number): Finished | null => (last?.entry.t === t ? last : null);
