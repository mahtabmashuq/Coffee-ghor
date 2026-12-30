// The save: defaults, the one gate all saved data goes through, and progress codes.
// The format is the web app's, so a code copied on the web opens here and the other way round.
import { ISSUES } from "./advice.ts";
import { CATS } from "./learn.ts";
import { BADGES, SPECIAL_XP, earned, entryXP } from "./progress.ts";
import { GRINDERS, MOKA, MOKA_SIZES, RECIPES, ROASTS, STRENGTH, SWEET, drinkIds } from "./recipes.ts";
import { clampStep } from "./steps.ts";
import type { BadgeId, CupRating, DrinkId, GrinderType, IssueId, LogEntry, MokaSize, PantryId, Past, RoastId, State, StrengthId, SweetId } from "./types.ts";
import { fromBase64, isObj, num, oneOf, toBase64 } from "./util.ts";

export const STORAGE_KEY = "coffee-ghor-v1";
export const LOG_MAX = 400; // older drinks are folded into S.past, so XP and badges never go backwards

/** A fresh state. A new object every time, so nothing can edit the defaults. */
export const defaults = (): State => ({
  drink: "cappuccino", people: 2, strength: "normal", sweet: "normal", source: "auto", roast: "medium",
  grinder: "ok",
  mokaWater: 300,
  mokaCoffee: 28,
  yieldPct: 88,
  pitcher: 350,
  mokaSize: 6,
  grinderType: "electric",
  setupDone: false,
  inv: { beans:true, ground:false, instant:false, milk:true, sugar:true, cocoa:false, ice:false, condensed:false, cinnamon:false, vanilla:false,
         butterscotch:false, cookies:false, cream:false,
         kettle:true, scale:false, thermo:false, flask:true, blender:false },
  view: "pick",
  step: 0,
  lang: "en",
  seenLearn: false,
  installSeen: false,
  appWelcomed: false,
  log: [],
  learned: {},
  quiz: {},
  past: { xp:0, cups:0, milk:0, specials:0, drinks:[] },
  badges: [],
  seenBadges: null
});
export const DEFAULTS: State = defaults();

const issueList = (a: unknown): IssueId[] =>
  Array.isArray(a) ? [...new Set(a.filter((i): i is IssueId => typeof i === "string" && Object.hasOwn(ISSUES, i)))] : [];
const isDrink = (v: unknown): v is DrinkId => (drinkIds() as unknown[]).includes(v);

/** One log entry rebuilt field by field from untrusted data, or null when it can't be one. */
export function cleanEntry(x: unknown): LogEntry | null {
  if (!isObj(x) || !isDrink(x.d)) return null;
  const t = num(x.t, 1, 4102444800000, 0);
  if (!t) return null;
  const e: LogEntry = { d: x.d, n: num(x.n, 1, 20, 1), t, rating: 0, issues: [] };
  const cups: CupRating[] = Array.isArray(x.ratings)
    ? x.ratings.slice(0, 20).map((c: unknown) => (isObj(c) ? { rating: num(c.rating, 1, 5, 0), issues: issueList(c.issues) } : null)).filter((c): c is CupRating => !!c && !!c.rating)
    : [];
  if (cups.length) { e.ratings = cups; e.rating = Math.round(cups.reduce((a, c) => a + c.rating, 0) / cups.length * 10) / 10; e.issues = issueList(cups.flatMap(c => c.issues)); }
  else if (x.rating) { e.rating = num(x.rating, 0, 5, 0, false); if (e.rating) e.issues = issueList(x.issues); }
  if (x.bonus === SPECIAL_XP) e.bonus = SPECIAL_XP;
  return e;
}

/** Every key rebuilt from known values and sane numbers, so a corrupt save or a hand-made code can't break the app. */
export function normalize(s: unknown): State {
  const d = defaults();
  if (!isObj(s)) return d;
  d.strength = oneOf(s.strength, Object.keys(STRENGTH) as StrengthId[], d.strength);
  d.sweet = oneOf(s.sweet, Object.keys(SWEET) as SweetId[], d.sweet);
  d.source = oneOf(s.source, ["auto", "beans", "ground"], d.source);
  d.roast = oneOf(s.roast, Object.keys(ROASTS) as RoastId[], d.roast);
  d.grinder = oneOf(s.grinder, ["ok", "check", "broken"], d.grinder);
  d.grinderType = oneOf(s.grinderType, Object.keys(GRINDERS) as GrinderType[], d.grinderType);
  d.lang = oneOf(s.lang, ["en", "bn"], d.lang);
  d.view = oneOf(s.view, ["pick", "setup", "cook", "done"], d.view);
  d.drink = oneOf(s.drink, drinkIds(), d.drink);
  d.people = num(s.people, 1, 20, d.people);
  // Older saves have no pot size: take the one closest to the saved water level
  const w = num(s.mokaWater, 50, 600, null);
  d.mokaSize = MOKA_SIZES.includes(+(s.mokaSize as MokaSize) as MokaSize) ? (+(s.mokaSize as MokaSize) as MokaSize)
    : w ? MOKA_SIZES.reduce((a, b) => (Math.abs(MOKA[b][0] - w) < Math.abs(MOKA[a][0] - w) ? b : a)) : d.mokaSize;
  d.mokaWater = w ?? MOKA[d.mokaSize][0];
  d.mokaCoffee = num(s.mokaCoffee, 5, 60, MOKA[d.mokaSize][1]);
  d.yieldPct = num(s.yieldPct, 50, 100, d.yieldPct);
  d.pitcher = num(s.pitcher, 100, 2000, d.pitcher);
  d.step = num(s.step, 0, 60, 0);
  for (const k of ["seenLearn", "installSeen", "appWelcomed"] as const) d[k] = s[k] === true;
  d.setupDone = s.setupDone === undefined ? true : s.setupDone === true; // people from before equipment setup keep their settings
  if (isObj(s.inv)) for (const k of Object.keys(d.inv) as PantryId[]) { const v = s.inv[k]; if (typeof v === "boolean") d.inv[k] = v; }
  // Drinks: rebuilt field by field, oldest first, one per timestamp
  const seen = new Set<number>();
  d.log = (Array.isArray(s.log) ? s.log : []).map(cleanEntry).filter((e): e is LogEntry => !!e).sort((a, b) => a.t - b.t)
    .map(e => { while (seen.has(e.t)) e.t++; seen.add(e.t); return e; });
  if (isObj(s.learned)) for (const c of CATS) for (const l of c.lessons) if (s.learned[l.id] === true) d.learned[l.id] = true;
  if (isObj(s.quiz)) for (const c of CATS) if (s.quiz[c.id] !== undefined) d.quiz[c.id] = num(s.quiz[c.id], 0, c.quiz.length, 0);
  const P = isObj(s.past) ? s.past : {};
  d.past = { xp: num(P.xp, 0, 1e7, 0), cups: num(P.cups, 0, 1e6, 0), milk: num(P.milk, 0, 1e6, 0), specials: num(P.specials, 0, 1e6, 0),
             drinks: Array.isArray(P.drinks) ? [...new Set(P.drinks.filter(isDrink))] : [] };
  const badges = (v: unknown[]) => [...new Set(v.filter((b): b is BadgeId => BADGES.some(x => x.id === b)))];
  d.badges = Array.isArray(s.badges) ? badges(s.badges) : [];
  d.seenBadges = Array.isArray(s.seenBadges) ? badges(s.seenBadges) : null;
  return foldLog(d);
}

/** Keeps the log a sensible size. What an old drink earned moves into `past`, so nothing is lost. */
export function foldLog(S: State): State {
  const over = S.log.length - LOG_MAX;
  if (over <= 0) return S;
  const past: Past = { ...S.past, drinks: [...S.past.drinks] };
  for (const x of S.log.slice(0, over)) {
    past.xp += entryXP(x);
    past.cups++;
    if (RECIPES.find(r => r.id === x.d)?.milk) past.milk++;
    if (x.bonus) past.specials++;
    if (!past.drinks.includes(x.d)) past.drinks.push(x.d);
  }
  return { ...S, past, log: S.log.slice(over) };
}

/** Opens a save (the stored JSON, or null on first run). Never throws: anything unreadable is a fresh start. */
export function loadState(json: string | null | undefined, now: number = Date.now()): State {
  let S: State;
  try { S = json ? normalize(JSON.parse(json)) : defaults(); } catch { S = defaults(); }
  if (S.view === "done") S = { ...S, view: "pick" }; // a saved finish screen is stale on reopen
  if (S.view === "cook") S = clampStep(S);
  return { ...S, badges: earned(S, now) }; // bank what's already earned, so a badge like On a Roll stays
}
export const saveState = (S: State): string => JSON.stringify(S);

/** Has anything been earned yet? */
export const hasProgress = (S: State): boolean => S.log.length > 0 || Object.keys(S.learned).length > 0 || Object.keys(S.quiz).length > 0;

/* ---------- Progress code: everything that makes the app yours, as one copyable line ---------- */
const SETTINGS_KEYS = ["drink","people","strength","sweet","source","roast","grinder","grinderType","mokaSize","mokaWater","mokaCoffee","yieldPct","pitcher","lang"] as const;

export function exportCode(S: State): string {
  const d = { v:1, log:S.log, learned:S.learned, quiz:S.quiz, inv:S.inv, past:S.past, badges:S.badges, set:Object.fromEntries(SETTINGS_KEYS.map(k => [k, S[k]])) };
  return "CG1." + toBase64(JSON.stringify(d));
}

/** Adds a code's progress to this state; pantry and pot settings come from the code. Null when it isn't a valid code. `count` is the drinks in the log after. */
export function importCode(S: State, raw: string, now: number = Date.now()): { state: State; count: number } | null {
  try {
    const m = String(raw).replace(/\s+/g, "").match(/CG1\.([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    const d: unknown = JSON.parse(fromBase64(m[1]));
    if (!isObj(d) || d.v !== 1) return null;
    // Merge, then send the result through the same gate as storage: nothing in a code is trusted
    const P = isObj(d.past) ? d.past : {}, Q = isObj(d.quiz) ? d.quiz : {}, set = isObj(d.set) ? d.set : {};
    const merged: Record<string, unknown> = { ...S,
      log: [...S.log, ...(Array.isArray(d.log) ? d.log.filter((x: unknown) => isObj(x) && !S.log.some(y => y.t === x.t)) : [])],
      learned: { ...S.learned, ...(isObj(d.learned) ? d.learned : {}) },
      inv: { ...S.inv, ...(isObj(d.inv) ? d.inv : {}) },
      quiz: Object.fromEntries(CATS.filter(c => S.quiz[c.id] !== undefined || Q[c.id] !== undefined).map(c => [c.id, Math.max(num(S.quiz[c.id], 0, 99, 0), num(Q[c.id], 0, 99, 0))])),
      past: { xp: Math.max(S.past.xp, num(P.xp, 0, 1e7, 0)), cups: Math.max(S.past.cups, num(P.cups, 0, 1e6, 0)), milk: Math.max(S.past.milk, num(P.milk, 0, 1e6, 0)),
              specials: Math.max(S.past.specials, num(P.specials, 0, 1e6, 0)), drinks: [...S.past.drinks, ...(Array.isArray(P.drinks) ? P.drinks : [])] },
      badges: [...S.badges, ...(Array.isArray(d.badges) ? d.badges : [])], view: "pick", setupDone: true };
    for (const k of SETTINGS_KEYS) if (set[k] !== undefined) merged[k] = set[k];
    const next = normalize(merged);
    return { state: { ...next, badges: earned(next, now) }, count: next.log.length };
  } catch { return null; }
}
