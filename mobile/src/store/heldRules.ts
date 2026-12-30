/** Advice that was taken while a drink is part way, with no storage in it, so it can be tested. */
import { SWEET, STRENGTH, applyFix, type Fix, type State } from "../core/index.ts";
import { isCode, partWay } from "./placeRules.ts";

const KNOWN: Record<Fix[0], readonly string[]> = { strength: Object.keys(STRENGTH), sweet: Object.keys(SWEET) };

/** One for each setting: the newest advice counts. */
export const withFix = (held: readonly Fix[], fix: Fix): Fix[] => [...held.filter(([key]) => key !== fix[0]), fix];

/** No drink is in the middle of its steps now: it was finished, it goes again from the top, or another one was picked. Going back to step 1 with Back does not count. */
const free = (from: State, to: State): boolean => !partWay(to) && (to.view !== "cook" || from.view !== "cook");

/**
 * Puts the advice in as soon as no drink on the stove can feel it. `waiting`: other drinks are still part way. Opening one
 * brings back the settings it was started with, so the advice is kept for after that one too.
 */
export function release(held: readonly Fix[], from: State, to: State, waiting: boolean): { state: State; held: readonly Fix[] } {
  if (!held.length) return { state: to, held };
  if (isCode(from, to)) return { state: to, held: [] };
  // Chosen by hand since then, on a recipe page: that is newer than the advice.
  const kept = to.view === "setup" && held.some(([key]) => to[key] !== from[key]) ? held.filter(([key]) => to[key] === from[key]) : held;
  if (!free(from, to)) return { state: to, held: kept };
  return { state: kept.reduce((S, fix) => (S[fix[0]] === fix[1] ? S : applyFix(S, fix)), to), held: waiting ? kept : [] };
}

/** What was saved is untrusted. */
export function reviveHeld(raw: string | null): Fix[] {
  if (!raw) return [];
  try {
    const all = JSON.parse(raw) as unknown;
    let out: Fix[] = [];
    for (const x of Array.isArray(all) ? all : []) {
      if (Array.isArray(x) && Object.hasOwn(KNOWN, String(x[0])) && KNOWN[x[0] as Fix[0]].includes(x[1])) out = withFix(out, [x[0], x[1], ""] as Fix);
    }
    return out;
  } catch {
    return [];
  }
}
