/** Which brew you are on when one pot is not enough, with no storage in it, so it can be tested. */
import type { State } from "../core/index.ts";

/** `round` counts from 1. */
export type Round = { drink: string; people: number; round: number; t: number };

const OLD = 3 * 3_600_000;

export const roundOf = (r: Round | null, drink: string, people: number, now: number): number =>
  (r && r.drink === drink && r.people === people && now - r.t < OLD && r.t <= now ? r.round : 1);

/** Finishing the drink, or starting it from the top, ends the count. Going back to step 1 with Back does not. */
export const roundEnds = (r: Round | null, from: State, to: State): boolean =>
  !!r && r.drink === to.drink && ((to.view === "done" && from.view !== "done") || (to.view === "cook" && from.view !== "cook" && to.step === 0));

export function reviveRound(raw: string | null, now: number): Round | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(raw) as Partial<Round> | null;
    if (!x || typeof x.drink !== "string" || typeof x.t !== "number" || !Number.isInteger(x.people) || !Number.isInteger(x.round)) return null;
    const { drink, people, round, t } = x as Round;
    return round > 1 && round <= 20 && roundOf({ drink, people, round, t }, drink, people, now) > 1 ? { drink, people, round, t } : null;
  } catch {
    return null;
  }
}
