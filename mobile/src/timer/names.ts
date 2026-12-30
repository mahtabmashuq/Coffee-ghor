/** Which step a timer is about, with no React in it, so it can be tested. The recipe can have changed since the timer started. */
import type { Lang, Step } from "../core/index.ts";
import type { RunningTimer } from "./clock.ts";

/** A title without its pot: "Pour the water (1/2)" is the same step as "(2/2)". */
const bare = (title: string): string => title.replace(/ \(\d+\/\d+\)$/, "");

/** Pass the steps as they are now, in the language of `lang`. */
type Now = { steps: readonly Pick<Step, "t" | "timer">[]; lang: Lang };

/** The timer's own step in the recipe as it is now, or -1 when that is not certain. */
export function stepOf(t: RunningTimer, { steps, lang }: Now): number {
  const title = t.title && bare(t.title[lang]), is = (s: Now["steps"][number] | undefined) => !!s && (title ? bare(s.t) === title : s.timer === t.total);
  if (is(steps[t.step])) return t.step;
  return title ? steps.findIndex(is) : -1;
}

/** What the timer is about: as it was called when it started. Null leaves only the drink's name to say. */
export const titleOf = (t: RunningTimer, now: Now): string | null => t.title?.[now.lang] ?? now.steps[stepOf(t, now)]?.t ?? null;

/** What comes after it, or undefined when that is not certain. */
export function afterOf(t: RunningTimer, now: Now): string | undefined {
  const at = stepOf(t, now);
  return at < 0 ? undefined : now.steps[at + 1]?.t;
}

/** Whether the timer is about the step on the screen: this drink, this step, this pot. Another pot's says nothing about this one, and neither does one from before the drink was started over. */
export const isOwn = (t: RunningTimer, at: Now & { drink: string; step: number; round: number }): boolean =>
  t.drink === at.drink && (t.round ?? 1) === at.round && stepOf(t, at) === at.step;
