import { dayKey, missing, ratingSummary, recipeById, special, stats, type DrinkId, type LastTime, type LogEntry, type Recipe, type SetupView, type State } from "../../core/index.ts";
import { capital, inWords } from "../../lib/words.ts";

/** The days in a row as a relative would say it. A gap is never called a loss. `short` stands next to the app's name, `full` is what a screen reader says. */
export function streakWords(S: State, now: number): { short: string; full: string } | null {
  const s = stats(S, now);
  if (!s.cups) return null;
  if (!s.streak) return { short: "Start a new row today", full: "Start a new row today" };
  if (s.streak === 1) {
    return s.madeToday ? { short: "Made one today", full: "Made one today. Tomorrow makes two in a row." }
      : { short: "Made one yesterday", full: "Made one yesterday. Today makes two in a row." };
  }
  const short = `${capital(inWords(s.streak))} days in a row`;
  return { short, full: s.madeToday ? short : `${short}. Make one today for ${inWords(s.streak + 1)}.` };
}

/** Today's special. Core picks it from what can be made right now, so a change in the Pantry picks another. Once one is made, it stays the one you made. */
export function todaysSpecial(S: State, now: number): { r: Recipe; done: boolean } | null {
  const today = special(S, now), made = today?.done && S.log.findLast((x) => !!x.bonus && dayKey(x.t) === dayKey(now));
  return made ? { r: recipeById(made.d), done: true } : today;
}

/**
 * What the last cup says about the next one. Core says "You loved it" whenever nobody said what was off, also after two stars.
 * Then its own words from the rating page are the true ones.
 */
export function lastWords(S: State, r: Recipe, last: LastTime): string {
  const x = S.log.findLast((e) => e.d === r.id && e.rating);
  if (!x || x.issues.length || x.rating >= 4) return last.text;
  return ratingSummary(S, r, [{ rating: x.rating, issues: [] }]).message?.d ?? last.text;
}

/** One short line for a drink. The recipe page has core's full description. */
export const SHELF_LINE: Record<DrinkId, string> = {
  moka: "Small, strong and black",
  italian: "With a sweet cremina",
  americano: "Black, with hot water",
  cappuccino: "Hot milk, thick foam",
  latte: "Lots of milk, mild",
  flatwhite: "Less milk, silky foam",
  mocha: "A latte with chocolate",
  doodh: "Boiled, sweet milk",
  icedlatte: "Cold milk over ice",
  icedmocha: "Over ice, with chocolate",
  dalgona: "No moka pot needed",
  fbutterscotch: "Smooth and sweet",
  fdarkchoc: "Rich and chocolatey",
  fcookies: "Creamy, with cookies",
};

const hasFive = (x: LogEntry): boolean => x.rating === 5 || (x.ratings ?? []).some((c) => c.rating === 5);

export type Status = {
  /** What the line of light under the cup says: none, lit, or bright. The words always say it too. */
  mark: "new" | "made" | "five";
  words: string;
  /** False: something is missing, so the cup is unlit. */
  ready: boolean;
};

/** Where you and a drink stand, in a few words. What is missing comes first, because that is what can be done something about. */
export function drinkStatus(S: State, r: Recipe): Status {
  const mine = S.log.filter((x) => x.d === r.id), rated = mine.filter((x) => x.rating);
  const mark = mine.some(hasFive) ? "five" : mine.length > 0 || S.past.drinks.includes(r.id) ? "made" : "new";
  const lacks = missing(S, r).map((m) => m.replace(/ \(.*\)$/, "").replace(/ or .*$/, "").replace(/^chocolate sandwich /, ""));
  if (lacks.length) return { mark, ready: false, words: lacks.length < 3 ? `Needs ${lacks.join(" and ")}` : `Needs ${lacks.length} things` };
  if (mark === "new") return { mark, ready: true, words: "New" };
  // The average, as in Learn: one person's 5 is not what everybody thought. The bright line under the cup remembers the 5.
  const avg = rated.length ? Math.round((rated.reduce((a, x) => a + x.rating, 0) / rated.length) * 10) / 10 : 0;
  return { mark, ready: true, words: avg === 5 ? "5 stars" : avg ? `Made, ${avg} ${avg === 1 ? "star" : "stars"}` : "Made" };
}

/** Said by a screen reader for a drink on the shelf. */
export const statusText = ({ mark, words, ready }: Status): string => !ready && mark !== "new" ? `${words}. You have made it before` : mark === "five" && words !== "5 stars" ? `${words}. It got 5 stars once` : words;

/** "10 steps, about 13 min" */
export const effort = (v: SetupView): string => `${v.stepCount} steps, about ${v.plan.minutes} min`;
