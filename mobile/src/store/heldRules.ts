/** Advice that was taken while a drink is part way, with no storage in it, so it can be tested. */
import { SWEET, STRENGTH, applyFix, type Fix, type State } from "../core/index.ts";
import { isCode, partWay } from "./placeRules.ts";

const KNOWN: Record<Fix[0], readonly string[]> = { strength: Object.keys(STRENGTH), sweet: Object.keys(SWEET) };

/** One for each setting: the newest advice counts. */
export const withFix = (held: readonly Fix[], fix: Fix): Fix[] => [...held.filter(([key]) => key !== fix[0]), fix];

/** The drink you were on is behind you: it was finished, or another one is picked that is not part way. */
const free = (from: State, to: State): boolean => !partWay(to) && (to.drink !== from.drink || (to.view !== "setup" && to.view !== "cook"));

/** The state with the advice in it. */
export const applyHeld = (held: readonly Fix[], S: State): State => held.reduce((s, fix) => (s[fix[0]] === fix[1] ? s : applyFix(s, fix)), S);
/** Without the advice about a setting that has been chosen by hand since, from what the recipe page showed: that is newer. */
export const withoutChosen = (held: readonly Fix[], page: State, to: State): readonly Fix[] =>
  held.some(([key]) => to[key] !== page[key]) ? held.filter(([key]) => to[key] === page[key]) : held;

/**
 * Where a change comes from. "shown": from a recipe page, which showed the very amounts that are in it now. They stay as they
 * are, also when a drink is started over, and advice that is not in them waits until Finish. "reset": the drink you were on
 * lost its amounts anyway, by another pot or after three hours.
 */
export type From = "shown" | "reset";
/**
 * Puts the advice into the state when its time has come, after every change. `waiting`: another drink is still part way.
 * Going on with that one brings back the settings it was started with, so the advice is kept for after it too.
 */
export function release(held: readonly Fix[], from: State, to: State, waiting: boolean, by?: From): { state: State; held: readonly Fix[] } {
  if (!held.length) return { state: to, held };
  if (isCode(from, to)) return { state: to, held: [] };
  if (by === "shown") return { state: to, held: !waiting && held.every(([key, value]) => to[key] === value) ? [] : held };
  if (by !== "reset" && !free(from, to)) return { state: to, held };
  return { state: applyHeld(held, to), held: waiting ? held : [] };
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
