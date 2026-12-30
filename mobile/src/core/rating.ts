// Rating a drink: one cup per person, then what to change next time.
import { ISSUES, advice } from "./advice.ts";
import type { Advice, CupRating, IssueId, LogEntry, Recipe, State } from "./types.ts";

/** A rating in progress. Keep it in UI state, not in the save. */
export type RatingDraft = {
  t: number; // the log entry
  n: number; // people to ask
  cur: CupRating; // the person rating now
  done: CupRating[];
  saved: boolean; // rateDrink() has been called
  applied: IssueId[]; // fixes already tapped
};
const blank = (): CupRating => ({ rating: 0, issues: [] });

export function newDraft(e: LogEntry): RatingDraft {
  const done: CupRating[] = e.ratings ? e.ratings.map(c => ({ rating: c.rating, issues: [...c.issues] })) : e.rating ? [{ rating: e.rating, issues: [...e.issues] }] : [];
  return { t: e.t, n: Math.min(20, Math.max(1, e.n || 1)), cur: blank(), done, saved: !!e.rating, applied: [] };
}
/** Five stars means nothing was off, so it clears the chips. */
export const draftStar = (D: RatingDraft, rating: number): RatingDraft => (D.saved ? D : { ...D, cur: { rating, issues: rating === 5 ? [] : D.cur.issues } });
export const draftIssue = (D: RatingDraft, id: IssueId): RatingDraft =>
  D.saved ? D : { ...D, cur: { ...D.cur, issues: D.cur.issues.includes(id) ? D.cur.issues.filter(i => i !== id) : [...D.cur.issues, id] } };
/** Keeps this person's cup and moves to the next one. When `complete`, call rateDrink(S, draft.t, draft.done). */
export function draftNext(D: RatingDraft): { draft: RatingDraft; complete: boolean } {
  if (D.saved || !D.cur.rating) return { draft: D, complete: false };
  const done = [...D.done, D.cur];
  return { draft: { ...D, done, cur: blank() }, complete: done.length >= D.n };
}

export type AdviceItem = Advice & { issue: IssueId; n: number; said: string | null }; // n: how many cups had it
export type RatingSummary = {
  heading: string;
  count: number;
  avg: number;
  advice: AdviceItem[]; // most common problem first
  message: { t: string; d: string } | null; // shown when there is no advice
  savedText: string; // replaces a fix button once it was tapped
};
/** What a saved rating shows, in the S.lang language. */
export function ratingSummary(S: State, r: Recipe, cups: CupRating[]): RatingSummary {
  const bn = S.lang === "bn", many = cups.length > 1, avg = cups.length ? cups.reduce((a, c) => a + c.rating, 0) / cups.length : 0;
  const count: Partial<Record<IssueId, number>> = {};
  for (const c of cups) for (const i of c.issues) count[i] = (count[i] || 0) + 1;
  const list = (Object.keys(count) as IssueId[]).map(issue => ({ issue, n: count[issue] || 0 })).sort((a, b) => b.n - a.n).map(({ issue, n }): AdviceItem => ({
    issue, n, ...advice(S, issue, r),
    said: many ? (bn ? `${n}/${cups.length} jon: ${ISSUES[issue][0]}` : `${n} of ${cups.length} said ${ISSUES[issue][0].toLowerCase()}`) : null }));
  return {
    heading: many ? `${cups.length} ratings · ${avg.toFixed(1)} average` : "How did it turn out?", count: cups.length, avg, advice: list,
    message: list.length ? null : avg >= 4
      ? { t: bn ? "Darun cup!" : "Great cup!", d: bn ? "Porer bar o same setting rakho." : "Keep the same settings next time." }
      : { t: bn ? "Rating er jonno dhonnobad." : "Thanks for rating.", d: bn ? "Porer bar ki gondogol chhilo bachai koro, app fix bole dibe." : "Pick what was off next time, and the app will suggest a fix." },
    savedText: bn ? "Porer barer jonno save hoyeche" : "Saved for next time" };
}
