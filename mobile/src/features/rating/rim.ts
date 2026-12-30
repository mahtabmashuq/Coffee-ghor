import type { DrinkId, State } from "@/core/index.ts";

/** What this drink's rim shows on the shelf once it has been made: gold when anyone ever gave it five stars. */
export const rimOf = (S: State, drink: DrinkId): "made" | "five" =>
  (S.log.some((x) => x.d === drink && (x.rating === 5 || x.ratings?.some((c) => c.rating === 5))) ? "five" : "made");
