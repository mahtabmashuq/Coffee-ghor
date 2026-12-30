/** What the recipe page of a drink shows, with no storage in it, so it can be tested. Its buttons start exactly that. */
import { selectDrink, setupView, type DrinkId, type Fix, type State } from "../core/index.ts";
import { applyHeld } from "./heldRules.ts";
import { fresh, partWay, type Place } from "./placeRules.ts";

/**
 * This drink picked, with your place in it. Looking at a recipe picks nothing, so a pot that is part way elsewhere is safe
 * until something is changed or started here.
 *
 * - The drink you are on, and one you left part way, look as they were started. Advice that waits stays out of them.
 * - Any other drink is new, so the advice for next time is already in it.
 */
export function drinkPage(S: State, drink: DrinkId, places: readonly Place[], held: readonly Fix[], now: number): State {
  const on = S.drink === drink && (S.view === "setup" || S.view === "cook");
  if (on && partWay(S)) return S;
  const place = fresh(places, now).find((p) => p.drink === drink);
  if (place) {
    const { t: _, ...was } = place;
    return { ...S, ...was, view: "setup" };
  }
  return on ? S : applyHeld(held, selectDrink(S, drink));
}

/** The step it stands at, counted from 0, when changing its amounts would lose that place. Also while something is missing and it cannot go on. */
export const placeIn = (page: State): number | null => (partWay(page) && page.step < setupView(page).stepCount ? page.step : null);
