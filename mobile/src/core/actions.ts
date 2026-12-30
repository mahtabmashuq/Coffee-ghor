// Everything that changes the state. Each one takes the state and returns a new one; the input is never edited.
import { BADGES, SPECIAL_XP, earned, special, stats } from "./progress.ts";
import type { Reward } from "./progress.ts";
import { MOKA, TUNE, recipe } from "./recipes.ts";
import type { TuneKey } from "./recipes.ts";
import { defaults, foldLog, importCode } from "./state.ts";
import { buildSteps, clampStep } from "./steps.ts";
import type { CatId, CupRating, DrinkId, Fix, GrinderStatus, GrinderType, Lang, LogEntry, MokaSize, PantryId, RoastId, SourceId, State, StrengthId, SweetId, View } from "./types.ts";
import { aAn, num } from "./util.ts";

export type Rewarded = { state: State; reward: Reward };
/** Runs a change that can earn XP and reports what it earned. */
export function withReward(S: State, change: (S: State) => State, now: number = Date.now()): Rewarded {
  const a = stats(S, now), before = earned(S, now, a);
  const next = foldLog(change(S));
  const b = stats(next, now), badges = earned(next, now, b);
  return { state: { ...next, badges },
    reward: { a, b, gained: b.xp - a.xp, up: b.li > a.li, badges: BADGES.filter(x => badges.includes(x.id) && !before.includes(x.id)) } };
}

/* ---------- Picking and setting up a drink ---------- */
/** Opens a drink's setup, from the list, Today's Special or the next move. Starts at step 1, unless you were cooking this very drink. */
export const selectDrink = (S: State, drink: DrinkId): State => goView({ ...S, drink, step: drink !== S.drink ? 0 : S.step }, "setup");
/** People, 1 to 20. */
export const setPeople = (S: State, people: number): State => ({ ...S, people: Math.min(20, Math.max(1, people)), step: 0 });
export type OptionValue = { strength: StrengthId; roast: RoastId; sweet: SweetId; source: SourceId };
export const setOption = <K extends keyof OptionValue>(S: State, key: K, value: OptionValue[K]): State => ({ ...S, [key]: value, step: 0 });
export const setLang = (S: State, lang: Lang): State => ({ ...S, lang });

/* ---------- Moving around ---------- */
/** Changes the view. Leaving the steps for the drink's setup keeps your place. To finish a drink use finishDrink(). */
export function goView(S: State, view: View): State {
  const keep = view === "cook" || view === "done" || (view === "setup" && S.view === "cook");
  const next = { ...S, view, step: keep ? S.step : 0 };
  return view === "cook" ? clampStep(next) : next;
}
/** Starts the steps again from the top. */
export const restart = (S: State): State => goView({ ...S, step: 0 }, "cook");
/** "Make another round" */
export const makeAgain = (S: State): State => goView({ ...S, step: 0 }, "setup");
/** Next (1) or Back (-1) in the steps. `finished`: that was Next on the last step, so call finishDrink(). */
export function moveStep(S: State, by: 1 | -1): { state: State; finished: boolean } {
  const last = buildSteps(S, recipe(S)).length - 1, at = Math.min(Math.max(0, S.step), last);
  if (by > 0 && at >= last) return { state: S, finished: true };
  return { state: { ...S, step: Math.max(0, at + by) }, finished: false };
}

/** After a change that can alter how many steps there are: while cooking, the step stays one that exists. */
const settle = (S: State): State => (S.view === "cook" ? clampStep(S) : S);

/* ---------- Finishing and rating ---------- */
export type WinLine = { icon: string; text: string; xp: number };
export type Finished = Rewarded & { entry: LogEntry; lines: WinLine[] };
/** Logs the drink that is picked now, with the special bonus when it is Today's Special. View becomes "done".
    Null, and nothing logged, unless you are cooking: a second tap on Finish must not count the drink twice. */
export function finishDrink(S: State, now: number = Date.now()): Finished | null {
  if (S.view !== "cook") return null;
  const r = recipe(S), sp = special(S, now), bonus = !!(sp && !sp.done && sp.r.id === S.drink), isNew = !stats(S, now).drinks.has(S.drink);
  const t = Math.max(now, (S.log.length ? S.log[S.log.length - 1].t : 0) + 1); // one entry per timestamp
  const entry: LogEntry = { d: S.drink, n: S.people, t, rating: 0, issues: [], ...(bonus ? { bonus: SPECIAL_XP } : {}) };
  const { state, reward } = withReward(S, s => ({ ...s, log: [...s.log, entry] }), now);
  return { state: { ...state, view: "done" }, reward, entry, lines: [
    { icon: "cup", text: `Made ${aAn(r.name)}`, xp: 20 },
    ...(isNew ? [{ icon: "compass", text: `Your first ${r.name}`, xp: 30 }] : []),
    ...(bonus ? [{ icon: "spark", text: "Today's special", xp: SPECIAL_XP }] : [])] };
}

/** Saves one cup per person on the log entry `t`. No cups, or no such entry: nothing changes. */
export function rateDrink(S: State, t: number, cups: CupRating[], now: number = Date.now()): Rewarded {
  return withReward(S, s => (!cups.length ? s : { ...s, log: s.log.map(x => (x.t !== t ? x : { ...x,
    ratings: cups.map(c => ({ rating: c.rating, issues: [...new Set(c.issues)] })),
    rating: Math.round(cups.reduce((a, c) => a + c.rating, 0) / cups.length * 10) / 10,
    issues: [...new Set(cups.flatMap(c => c.issues))] })) }), now);
}
/** What an advice button does: changes one setting for next time. */
export const applyFix = (S: State, fix: Fix): State => settle({ ...S, [fix[0]]: fix[1] });

/* ---------- Learn ---------- */
export const learnLesson = (S: State, id: string, now: number = Date.now()): Rewarded => withReward(S, s => ({ ...s, learned: { ...s.learned, [id]: true } }), now);
/** Keeps the best score. Get `score` from scoreQuiz(). */
export const finishQuiz = (S: State, cat: CatId, score: number, now: number = Date.now()): Rewarded =>
  withReward(S, s => ({ ...s, quiz: { ...s.quiz, [cat]: Math.max(s.quiz[cat] || 0, score) } }), now);
/** Call when Learn is shown, after reading freshBadges(). Returns the same object when there is nothing new, so an effect can't loop. */
export function markBadgesSeen(S: State, now: number = Date.now()): State {
  const got = earned(S, now);
  return S.seenBadges && S.seenBadges.join() === got.join() ? S : { ...S, seenBadges: got };
}

/* ---------- Pantry and equipment ---------- */
export const setPantry = (S: State, id: PantryId, on: boolean): State => settle({ ...S, inv: { ...S.inv, [id]: on } });
export const togglePantry = (S: State, id: PantryId): State => setPantry(S, id, !S.inv[id]);
/** Also fills in the pot's water and coffee. */
export const setMoka = (S: State, size: MokaSize): State => settle({ ...S, mokaSize: size, mokaWater: MOKA[size][0], mokaCoffee: MOKA[size][1] });
/** "No grinder" means ground coffee is in the house. In the equipment setup screens (first run, or opened again from Pantry)
    pass firstRun = true: there any grinder means beans are too. */
export const setGrinderType = (S: State, type: GrinderType, firstRun = false): State =>
  settle({ ...S, grinderType: type, inv: type === "none" ? { ...S.inv, ground: true } : firstRun ? { ...S.inv, beans: true } : S.inv });
export const setGrinderStatus = (S: State, grinder: GrinderStatus): State => settle({ ...S, grinder });
export const setPitcher = (S: State, pitcher: number): State => settle({ ...S, pitcher });
/** Fine-tuning, kept inside the TUNE limits. Text that isn't a number changes nothing. */
export function setTune(S: State, key: TuneKey, raw: string | number): State {
  const v = num(raw, TUNE[key].min, TUNE[key].max, null);
  return v === null ? S : settle({ ...S, [key]: v });
}
/** Equipment setup finished or skipped. */
export const finishSetup = (S: State): State => ({ ...S, setupDone: true });
/** Notes that a one-time screen has been shown. */
export const markSeen = (S: State, key: "seenLearn" | "installSeen" | "appWelcomed"): State => ({ ...S, [key]: true });
/** Pantry, pot and drink settings back to the defaults. Progress, language and "already seen" screens stay. */
export const resetSettings = (S: State): State => ({ ...defaults(), log: S.log, learned: S.learned, quiz: S.quiz, past: S.past, badges: S.badges, seenBadges: S.seenBadges,
  lang: S.lang, setupDone: S.setupDone, installSeen: S.installSeen, seenLearn: S.seenLearn, appWelcomed: S.appWelcomed });

/** The Restore button: importCode(), and the welcome screen counts as handled. */
export function restoreProgress(S: State, raw: string, now: number = Date.now()): { state: State; count: number } | null {
  const res = importCode(S, raw, now);
  return res && { ...res, state: markSeen(res.state, "appWelcomed") };
}
