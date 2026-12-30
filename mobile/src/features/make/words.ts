import { missing, stats, type DrinkId, type LogEntry, type Recipe, type State } from "@/core/index.ts";
import type { RimState } from "@/drinks";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const inWords = (n: number): string => WORDS[n] ?? String(n);
const capital = (s: string): string => s[0].toUpperCase() + s.slice(1);

/** The streak as a relative would say it. A gap is never called a loss. */
export function streakWords(S: State, now: number): string {
  const s = stats(S, now);
  if (!s.cups) return "What are we making?";
  if (!s.streak) return "Start a new row today";
  if (s.streak === 1) return s.madeToday ? "Made today. Tomorrow makes two in a row." : "Made yesterday. Today makes two in a row.";
  const row = `${capital(inWords(s.streak))} days in a row`;
  return s.madeToday ? row : `${row}. Make one today for ${inWords(s.streak + 1)}.`;
}

/** One short line for the shelf. The recipe page has core's full description. */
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
  rim: RimState;
  /** What the rim says. */
  history: string;
  /** Whether it can be made now. Null when there is nothing to add. */
  ready: { ok: boolean; text: string } | null;
};

/** A rim is never shown without these words next to it. */
export function drinkStatus(S: State, r: Recipe): Status {
  const mine = S.log.filter((x) => x.d === r.id), rated = mine.filter((x) => x.rating);
  const made = mine.length > 0 || S.past.drinks.includes(r.id);
  const rim: RimState = mine.some(hasFive) ? "five" : made ? "made" : "new";
  const lacks = missing(S, r).map((m) => m.replace(/ \(.*\)$/, "").replace(/ or .*$/, "").replace(/^chocolate sandwich /, ""));
  const ready = lacks.length
    ? { ok: false, text: lacks.length < 3 ? `needs ${lacks.join(" and ")}` : `needs ${lacks.length} things` }
    : rim === "new" ? { ok: true, text: "ready to make" } : null;
  if (rim === "five") return { rim, history: "5 star cup", ready };
  if (rim === "new") return { rim, history: "New", ready };
  const avg = rated.length ? Math.round((rated.reduce((a, x) => a + x.rating, 0) / rated.length) * 10) / 10 : 0;
  return { rim, history: avg && !lacks.length ? `Made, ${avg} ${avg === 1 ? "star" : "stars"}` : "Made", ready };
}

export const statusText = (s: Status): string => (s.ready ? `${s.history}, ${s.ready.text}` : s.history);
