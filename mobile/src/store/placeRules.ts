/** Which half-made drinks are remembered, with no storage in it, so it can be tested. */
import { goView, moveStep, normalize, recipeById, selectDrink, setOption, setPeople, setupView, type DrinkId, type State } from "../core/index.ts";

/** Where you were in a drink, and what you had chosen for it. */
export type Place = Pick<State, "drink" | "step" | "people" | "strength" | "sweet" | "roast" | "source"> & { t: number };

export const MOST = 3;
/** A pot from three hours ago is not part way, it is cold. */
export const OLD = 3 * 3_600_000;

/** Not finished, and past the first step. */
export const partWay = (S: State): boolean => S.step > 0 && (S.view === "setup" || S.view === "cook");
export const fresh = (list: readonly Place[], now: number): Place[] => list.filter((p) => now - p.t < OLD && p.t <= now);

/** Only a progress code replaces all three at once. What was part way belongs to the kitchen before it. */
export const isCode = (from: State, to: State): boolean => to.log !== from.log && to.inv !== from.inv && to.learned !== from.learned;

/**
 * The places after a change of state. Picking another drink keeps the one you leave. A drink that is going again, or is
 * finished, needs no place. Returns the same list when nothing changed.
 */
export function keep(list: readonly Place[], from: State, to: State, now: number): readonly Place[] {
  if (isCode(from, to)) return [];
  const left = to.drink !== from.drink && partWay(from);
  const going = to.view === "done" || partWay(to);
  if (!left && !(going && list.some((p) => p.drink === to.drink))) return list;
  const rest = fresh(list, now).filter((p) => !(left && p.drink === from.drink) && !(going && p.drink === to.drink));
  if (!left) return rest;
  const { drink, step, people, strength, sweet, roast, source } = from;
  return [{ drink, step, people, strength, sweet, roast, source, t: now }, ...rest].slice(0, MOST);
}

/** Puts back the drink, how many people it was for and how they take it. The step is `step`, or the one you had reached. */
export function goTo(S: State, place: Place | null, drink: DrinkId, step = place?.step): State {
  let next = S.drink === drink ? S : selectDrink(S, drink);
  if (place) {
    next = setPeople(next, place.people);
    for (const key of ["strength", "sweet", "roast", "source"] as const) next = setOption(next, key, place[key]);
  }
  next = goView(next, "cook");
  // The recipe can have become shorter since, and moveStep never leaves it.
  for (let i = 0; step !== undefined && next.step !== step && i < 60; i++) {
    const moved = moveStep(next, step > next.step ? 1 : -1);
    if (moved.finished) break;
    next = moved.state;
  }
  return next;
}

/** The step of a place, counted from 1, and how many there are. Null when it can no longer be made, or is too old. */
export function resumable(S: State, place: Place, now: number): { step: number; of: number } | null {
  if (now - place.t >= OLD) return null;
  const v = setupView({ ...S, ...place, view: "setup" }, recipeById(place.drink));
  return v.resumeStep === null ? null : { step: v.resumeStep + 1, of: v.stepCount };
}

/** What was saved is untrusted: each entry is rebuilt from values that exist, or dropped. */
export function revivePlaces(raw: string | null, now: number): Place[] {
  if (!raw) return [];
  try {
    const all = JSON.parse(raw) as unknown;
    if (!Array.isArray(all)) return [];
    const out: Place[] = [];
    for (const x of all as Partial<Place>[]) {
      if (!x || typeof x !== "object" || typeof x.t !== "number" || !Number.isFinite(x.t)) continue;
      const S = normalize(x);
      if (S.drink !== x.drink || S.step < 1 || out.some((p) => p.drink === S.drink)) continue;
      out.push({ drink: S.drink, step: S.step, people: S.people, strength: S.strength, sweet: S.sweet, roast: S.roast, source: S.source, t: x.t });
    }
    return fresh(out, now).slice(0, MOST);
  } catch {
    return [];
  }
}
