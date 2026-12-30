// XP, levels, badges, streaks, Today's Special and the next move.
// All of it is worked out from the log, so nothing double-counts.
import { CATS } from "./learn.ts";
import { missing } from "./plan.ts";
import { RECIPES } from "./recipes.ts";
import type { BadgeId, CatId, DrinkId, LogEntry, Recipe, State } from "./types.ts";
import { aAn, dayKey } from "./util.ts";

export const SPECIAL_XP = 25;
/** [XP needed, name] */
export const LEVELS: [xp: number, name: string][] = [[0,"Beginner"],[100,"Apprentice"],[250,"Home Barista"],[500,"Skilled Barista"],[900,"Coffee Master"]];

export type Stats = {
  xp: number;
  cups: number;
  drinks: Set<DrinkId>; // every drink ever made
  streak: number; // days in a row, up to today or yesterday
  li: number; // level index, 0 to LEVELS.length - 1
  level: string;
  from: number; // XP where this level starts
  to: number | null; // XP where the next one starts, null at the top
  nextName: string | null;
  avg: number; // average rating, 0 when nothing is rated
  madeToday: boolean;
  milkCups: number;
  specials: number;
};

const has5 = (x: LogEntry): boolean => x.rating === 5 || (x.ratings || []).some(c => c.rating === 5);
/** XP one logged drink earned: made it, rated it, extra raters, a 5-star cup, today's special */
export const entryXP = (x: LogEntry): number =>
  20 + (x.rating ? 10 : 0) + 5 * Math.max(0, (x.ratings || []).length - 1) + (has5(x) ? 10 : 0) + (x.bonus === SPECIAL_XP ? SPECIAL_XP : 0);

export function stats(S: State, now: number = Date.now()): Stats {
  const log = S.log, P = S.past, drinks = new Set<DrinkId>([...P.drinks, ...log.map(x => x.d)]);
  const rated = log.filter(x => x.rating);
  let xp = P.xp + drinks.size * 30 + Object.keys(S.learned).length * 5;
  for (const x of log) xp += entryXP(x);
  for (const c of Object.keys(S.quiz) as CatId[]) xp += (S.quiz[c] || 0) * 15;
  const days = new Set(log.map(x => dayKey(x.t)));
  let streak = 0;
  const d = new Date(now);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  let li = 0;
  LEVELS.forEach(([min], i) => { if (xp >= min) li = i; });
  const next = LEVELS[li + 1];
  return {
    xp, cups: P.cups + log.length, drinks, streak, li, level: LEVELS[li][1], from: LEVELS[li][0], to: next ? next[0] : null, nextName: next ? next[1] : null,
    avg: rated.length ? rated.reduce((a, x) => a + x.rating, 0) / rated.length : 0,
    madeToday: days.has(dayKey(now)),
    milkCups: P.milk + log.filter(x => RECIPES.find(r => r.id === x.d)?.milk).length,
    specials: P.specials + log.filter(x => x.bonus === SPECIAL_XP).length
  };
}

/** How full the level bar is, 0 to 100. */
export const levelPct = (s: Stats): number => (s.to ? Math.round((s.xp - s.from) / (s.to - s.from) * 100) : 100);

/* ---------- Badges ---------- */
export type Badge = { id: BadgeId; icon: string; name: string; desc: string; test: (s: Stats, S: State) => boolean };
export const BADGES: Badge[] = [
  { id:"first", icon:"cup", name:"First Cup", desc:"Finish your first drink", test: s => s.cups >= 1 },
  { id:"regular", icon:"medal", name:"Regular", desc:"Make 10 drinks", test: s => s.cups >= 10 },
  { id:"explorer", icon:"compass", name:"Explorer", desc:"Try 5 different drinks", test: s => s.drinks.size >= 5 },
  { id:"menu", icon:"trophy", name:"Full Menu", desc:`Make all ${RECIPES.length} drinks`, test: s => s.drinks.size >= RECIPES.length },
  { id:"milk", icon:"milk", name:"Milk Master", desc:"Make 5 milk drinks", test: s => s.milkCups >= 5 },
  { id:"perfect", icon:"star", name:"Perfect Cup", desc:"Rate a drink 5 stars", test: (_, S) => S.log.some(has5) },
  { id:"crowd", icon:"crowd", name:"Crowd Pleaser", desc:"Make a round for 6 or more", test: (_, S) => S.log.some(x => x.n >= 6) },
  { id:"streak", icon:"flame", name:"On a Roll", desc:"Make coffee 3 days in a row", test: s => s.streak >= 3 },
  { id:"chef", icon:"spark", name:"Chef's Pick", desc:"Make 3 of Today's Specials", test: s => s.specials >= 3 },
  { id:"safety", icon:"shield", name:"Safety First", desc:"Finish every Safety lesson", test: (_, S) => CATS.filter(c => c.id === "safety").every(c => c.lessons.every(l => S.learned[l.id])) },
  { id:"scholar", icon:"learn", name:"Scholar", desc:"Ace every quiz", test: (_, S) => CATS.every(c => S.quiz[c.id] === c.quiz.length) }
];
/** Badges held now, in BADGES order. Once earned a badge is kept: the streak can end and On a Roll stays. */
export function earned(S: State, now: number = Date.now(), s: Stats = stats(S, now)): BadgeId[] {
  return BADGES.filter(b => S.badges.includes(b.id) || b.test(s, S)).map(b => b.id);
}
/** Badges earned since Learn was last opened, to make them glow. */
export function freshBadges(S: State, now: number = Date.now()): BadgeId[] {
  const seen = S.seenBadges;
  return seen ? earned(S, now).filter(id => !seen.includes(id)) : [];
}

/* ---------- What an action earned ---------- */
export type Reward = { a: Stats; b: Stats; gained: number; up: boolean; badges: Badge[] }; // a: before, b: after
export type WinCard = { icon: string; kicker: string; title: string; text: string; more: { icon: string; text: string }[] };
/** The toast and the card a reward deserves. After a finished drink the finish screen shows it instead. */
export function announcement(res: Reward): { toast: string | null; card: WinCard | null } {
  const B = res.badges, b = res.b, toast = res.gained > 0 ? `+${res.gained} XP` : null;
  if (!res.up && !B.length) return { toast, card: null };
  const more = (l: Badge[]) => l.map(x => ({ icon: x.icon, text: x.name }));
  return { toast, card: res.up
    ? { icon: b.li >= 4 ? "trophy" : "medal", kicker: `Level ${b.li + 1} of ${LEVELS.length}`, title: `You're now ${aAn(b.level)}!`,
        text: b.to ? `${b.to - b.xp} XP to ${b.nextName}. Keep brewing.` : "That's the top level. Take a bow.", more: more(B) }
    : { icon: B[0].icon, kicker: "New badge", title: B[0].name, text: B[0].desc + ".", more: more(B.slice(1)) } };
}

/* ---------- Today's Special ---------- */
const hashStr = (s: string): number => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** One drink a day you can make right now, worth a bonus. Same pick all day. Null when nothing can be made. */
export function special(S: State, now: number = Date.now()): { r: Recipe; done: boolean } | null {
  const pool = RECIPES.filter(r => !missing(S, r).length);
  if (!pool.length) return null;
  const today = dayKey(now);
  return { r: pool[hashStr(today) % pool.length], done: S.log.some(x => !!x.bonus && dayKey(x.t) === today) };
}

/** Drinks waiting for a rating, newest first. */
export const unrated = (S: State): LogEntry[] => S.log.filter(x => !x.rating).reverse();
/** How often each drink is in the log. */
export function madeCounts(S: State): Partial<Record<DrinkId, number>> {
  const made: Partial<Record<DrinkId, number>> = {};
  for (const x of S.log) made[x.d] = (made[x.d] || 0) + 1;
  return made;
}

/* ---------- Your next move ---------- */
export type MoveAction =
  | { type: "rate"; t: number } // open the rating for this log entry
  | { type: "drink"; drink: DrinkId } // open this drink's setup
  | { type: "lesson"; cat: CatId; lesson: string } // open this lesson
  | { type: "quiz"; cat: CatId }; // open this category, where the quiz is
export type Move = { txt: string; xp: number; action: MoveAction };
/** The single most useful thing to do now, and what it's worth. */
export function nextMove(S: State, now: number = Date.now()): Move {
  const todo = unrated(S);
  if (todo.length) return { txt: `Rate your ${RECIPES.find(x => x.id === todo[0].d)?.name || "drink"}`, xp: 10, action: { type: "rate", t: todo[0].t } };
  const made = stats(S, now).drinks, sp = special(S, now);
  if (!S.log.length && !S.past.cups) return { txt: "Make your first drink", xp: 50, action: { type: "drink", drink: S.drink } };
  if (sp && !sp.done) return { txt: `Make today's special: ${sp.r.name}`, xp: 20 + SPECIAL_XP + (made.has(sp.r.id) ? 0 : 30), action: { type: "drink", drink: sp.r.id } };
  for (const c of CATS) { const l = c.lessons.find(l => !S.learned[l.id]); if (l) return { txt: `Read "${l.t}"`, xp: 5, action: { type: "lesson", cat: c.id, lesson: l.id } }; }
  const fresh = RECIPES.find(r => !made.has(r.id) && !missing(S, r).length);
  if (fresh) return { txt: `Try a ${fresh.name} for the first time`, xp: 50, action: { type: "drink", drink: fresh.id } };
  const q = CATS.find(c => (S.quiz[c.id] || 0) < c.quiz.length);
  if (q) return { txt: `Ace the ${q.name} quiz`, xp: 15 * (q.quiz.length - (S.quiz[q.id] || 0)), action: { type: "quiz", cat: q.id } };
  return { txt: "Make another drink", xp: 20, action: { type: "drink", drink: S.drink } };
}

/** First visit to Learn: [icon, title, text] */
export const INTRO: [icon: string, title: string, text: string][] = [
  ["cup", "Every drink counts", "Finish a drink to earn XP. Then rate it: tell the app what was off, and it tells you exactly what to change next time."],
  ["book", "Short lessons and quizzes", "Five topics, from the drinks themselves to safety. Each lesson takes a minute. Tap Got it, then take the 3-question quiz."],
  ["trophy", "Level up and collect badges", `Go from Beginner to Coffee Master, and unlock ${BADGES.length} badges along the way, like Milk Master and Full Menu. Make Today's Special for bonus XP.`]
];
