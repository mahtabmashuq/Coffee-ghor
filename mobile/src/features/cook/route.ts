import type { Lang, Step } from "../../core/index.ts";

/** One pot is not always enough. src/core writes the steps of one round; this says where Next and Back go in the others. */
export type Rounds = { round: number; brews: number };
export type Stop = { index: number } & Pick<Rounds, "round">;

const find = (steps: readonly Pick<Step, "a">[], a: Step["a"]): number => steps.findIndex((s) => s.a === a);

/** Steps this round has no use for: "brew again" after the last pot, and the cremina, which belongs to the first one. */
const over = (a: Step["a"], { round, brews }: Rounds): boolean =>
  (a === "again" && round >= brews) || ((a === "sugar" || a === "cremina") && round > 1);

/** Where Next (1) or Back (-1) leads. Null at either end. */
export function nextStop(steps: readonly Pick<Step, "a">[], index: number, by: 1 | -1, at: Rounds): Stop | null {
  // Back from the start of the second pot is the end of the first.
  if (by < 0 && at.round > 1 && index === find(steps, "water")) return { index: find(steps, "again"), round: at.round - 1 };
  let to = index + by;
  while (steps[to] && over(steps[to].a, at)) to += by;
  return steps[to] ? { index: to, round: at.round } : null;
}

/** From "brew again" back to the water, for the next pot. */
export const nextPot = (steps: readonly Pick<Step, "a">[], { round }: Rounds): Stop => ({ index: find(steps, "water"), round: round + 1 });

/** A step's title in this round: core always writes the first. */
export function titleIn(step: Pick<Step, "a" | "t">, { round, brews }: Rounds, lang: Lang): string {
  if (step.a === "again" && round > 1) {
    const n = Math.max(1, brews - round);
    return lang === "bn" ? `Aro ${n} bar brew koro` : `Brew ${n} more ${n === 1 ? "time" : "times"}`;
  }
  return step.t.replace(/\(1\/(\d+)\)$/, `(${round}/$1)`);
}
