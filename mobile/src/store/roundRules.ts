/** Which brew you are on when one pot is not enough, with no storage in it, so it can be tested. */
import type { State } from "../core/index.ts";
import { MOST, OLD } from "./placeRules.ts";

/** One for each drink that is past its first pot, the newest first. `round` counts from 1. */
export type Round = { drink: string; people: number; round: number; t: number };

const live = (r: Round, now: number): boolean => now - r.t < OLD && r.t <= now;

export const roundOf = (list: readonly Round[], drink: string, people: number, now: number): number =>
  list.find((r) => r.drink === drink && r.people === people && live(r, now))?.round ?? 1;

/** The counts with this drink's replaced. The others keep theirs: as many as there can be drinks part way. A pot of an earlier try (0) is none of this one's. */
export const withRound = (list: readonly Round[], next: Round): readonly Round[] => next.round < 1 ? list :
  [...(next.round > 1 ? [next] : []), ...list.filter((r) => r.drink !== next.drink && live(r, next.t))].slice(0, MOST + 1);

/** Finishing the drink, or starting it from the top, ends its count. Going back to step 1 with Back does not. Returns the same list when nothing ended. */
export function afterMove(list: readonly Round[], from: State, to: State): readonly Round[] {
  const ends = (to.view === "done" && from.view !== "done") || (to.view === "cook" && from.view !== "cook" && to.step === 0);
  return ends && list.some((r) => r.drink === to.drink) ? list.filter((r) => r.drink !== to.drink) : list;
}

/** What was saved is untrusted. An older version of the app saved one count and no list. */
export function reviveRounds(raw: string | null, now: number): Round[] {
  if (!raw) return [];
  try {
    const all = JSON.parse(raw) as unknown, out: Round[] = [];
    for (const x of (Array.isArray(all) ? all : [all]) as (Partial<Round> | null)[]) {
      if (!x || typeof x.drink !== "string" || typeof x.t !== "number" || !Number.isInteger(x.people) || !Number.isInteger(x.round)) continue;
      const { drink, people, round, t } = x as Round;
      if (round > 1 && round <= 20 && live({ drink, people, round, t }, now) && !out.some((r) => r.drink === drink)) out.push({ drink, people, round, t });
    }
    return out.slice(0, MOST + 1);
  } catch {
    return [];
  }
}
