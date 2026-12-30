/** What a change in the kitchen does to a drink that is part way, with no storage in it, so it can be tested. */
import { buildSteps, plan, recipeById, type DrinkId, type State } from "../core/index.ts";
import { fresh, isCode, partWay, type Place } from "./placeRules.ts";

/** A drink part way: its step counted from 1, and how many there are. */
export type Half = { drink: DrinkId; name: string; step: number; of: number };

/** Everything but the pantry that a recipe is worked out from. The choices of a drink itself are kept with its place. */
const POTS = ["mokaSize", "mokaWater", "mokaCoffee", "yieldPct", "pitcher", "grinder", "grinderType"] as const satisfies readonly (keyof State)[];

/** The kitchen as each drink part way sees it: the one you are on, then the ones you left. */
function views(S: State, places: readonly Place[], now: number): State[] {
  const others = fresh(places, now).filter((p) => p.drink !== S.drink || !partWay(S)).map((p): State => ({ ...S, ...p, view: "setup" }));
  return partWay(S) ? [S, ...others] : others;
}
const stepsOf = (S: State) => { const r = recipeById(S.drink); return buildSteps(S, r, plan(S, r), "en"); };
const halfOf = (S: State): Half => ({ drink: S.drink, name: recipeById(S.drink).name, step: S.step + 1, of: stepsOf(S).length });

/** The drinks that are part way now. */
export const halfMade = (S: State, places: readonly Place[], now: number): Half[] => views(S, places, now).map(halfOf).filter((h) => h.step <= h.of);

/**
 * The drinks part way that would go on with other steps or other amounts. What is behind them does not count: once the
 * coffee is ground, another grinder changes nothing. A switch in the pantry counts only when it changes the steps, not when
 * it changes how one is worded. Without its milk a drink cannot be opened, but it waits where it was until there is some.
 */
export function atRisk(from: State, to: State, places: readonly Place[], now: number): Half[] {
  const pots = POTS.some((key) => to[key] !== from[key]);
  if ((!pots && to.inv === from.inv) || isCode(from, to)) return [];
  const kitchen = Object.fromEntries([...POTS, "inv" as const].map((key) => [key, to[key]])) as Pick<State, (typeof POTS)[number] | "inv">;
  return views(from, places, now).filter((was) => {
    // The change starts this drink over by itself.
    if (to.drink === was.drink && to.step === 0 && was.view === from.view && was.step === from.step) return false;
    const before = stepsOf(was);
    if (was.step >= before.length) return false;
    // With more than one pot the way leads back to the water.
    const water = before.findIndex((s) => s.a === "water"), more = before.some((s) => s.a === "again");
    const at = more && water >= 0 ? Math.min(was.step, water) : was.step;
    const rest = (S: State, words: boolean) => JSON.stringify(stepsOf(S).slice(at).map((s) => [s.a, s.timer, words && [s.t, s.d]]));
    const is: State = { ...was, ...kitchen };
    return rest(was, false) !== rest(is, false) || (pots && rest(was, true) !== rest({ ...is, inv: was.inv }, true));
  }).map(halfOf);
}

/** "Latte (step 8 of 10) and Mocha (step 3 of 9)" */
export const halfWords = (list: readonly Half[]): string => {
  const all = list.map((h) => `${h.name} (step ${h.step} of ${h.of})`);
  return all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
};
