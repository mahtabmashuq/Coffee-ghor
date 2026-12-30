import { applyFix, type Fix } from "@/core/index.ts";
import { addHeld, dropHeld } from "./held";
import { fresh, partWay } from "./placeRules";
import { getPlaces } from "./places";
import { act, getState } from "./store";

/**
 * What an advice button does. It says "for next time", so a drink that is part way keeps the amounts it was started with:
 * the store puts the advice in by itself when that drink is finished, and the page of any other drink shows it already.
 * With nothing part way it counts at once.
 */
export function holdFix(fix: Fix): void {
  const now = partWay(getState());
  if (now || fresh(getPlaces(), Date.now()).length) addHeld(fix); else dropHeld(fix);
  if (!now) act((S) => applyFix(S, fix));
}
