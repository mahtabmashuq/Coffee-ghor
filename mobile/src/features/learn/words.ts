import { plural, type CatId, type Category, type LogEntry, type State, type Stats, recipeById, whenText } from "@/core/index.ts";

const NUMBERS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** What you have made so far, in one or two calm sentences. */
export function summary(s: Stats): string {
  if (!s.cups) return "Finish your first drink to start earning XP.";
  const made = `${plural(s.cups, "drink", "drinks")} made${s.avg ? `, ${s.avg.toFixed(1)} stars on average` : ""}.`;
  if (s.streak >= 2) return `${made} ${NUMBERS[s.streak] ?? s.streak}\u00a0days\u00a0in\u00a0a\u00a0row.`;
  return s.streak ? made : `${made} Start a new row today.`;
}

export const toNextLevel = (s: Stats): string => (s.to ? `${s.to - s.xp} XP to ${s.nextName}` : "Top level");

export const lessonsDone = (S: State, c: Category): number => c.lessons.filter((l) => S.learned[l.id]).length;

/** Undefined until the quiz has been finished once, which is not the same as a best score of 0. */
export const bestScore = (S: State, id: CatId): number | undefined => S.quiz[id];

export const drinkName = (x: LogEntry): string => recipeById(x.d).name;
export const drinkNote = (x: LogEntry): string => `${whenText(x.t)} · ${plural(x.n, "person", "people")}`;
