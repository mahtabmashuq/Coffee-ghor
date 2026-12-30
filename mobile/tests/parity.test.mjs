// Holds src/core to the web app. Loads the real ../app.js in a VM with a stub page, puts both sides in the
// same state, and compares what they say and do. If app.js changes and the port does not, this fails.
// Run from mobile/: node --test tests/parity.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

process.removeAllListeners("warning"); // package.json has no "type", so Node warns about guessing ES modules
const core = await import("../src/core/index.ts");

/* ---------- The web app, without a page ---------- */
const script = new vm.Script(readFileSync(fileURLToPath(new URL("../../app.js", import.meta.url)), "utf8"), { filename: "app.js" });
const NOW = new Date(2026, 11, 30, 9, 30).getTime();

function stubPage(save) {
  class El {
    constructor() { this.innerHTML = ""; this.textContent = ""; this.className = ""; this.value = ""; this.dataset = {}; this.isConnected = true; this.offsetWidth = 0; this.scrollTop = 0; this.kids = {};
      const cls = new Set(); this.classList = { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), contains: c => cls.has(c), toggle: (c, on = !cls.has(c)) => { on ? cls.add(c) : cls.delete(c); return on; } };
      this.style = { setProperty() {} }; }
    querySelector(sel) { return this.kids[sel] ??= new El(); }
    querySelectorAll() { return []; }
    getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  }
  for (const f of ["setAttribute", "addEventListener", "appendChild", "append", "prepend", "remove", "focus", "blur", "select", "animate"]) El.prototype[f] = () => {};
  const document = new El(), heard = {};
  document.body = new El(); document.documentElement = new El(); document.activeElement = null; document.visibilityState = "visible";
  document.createElement = () => new El(); document.addEventListener = (type, fn) => (heard[type] ??= []).push(fn);
  document.querySelector("#tab-inv").classList.add("hide"); document.querySelector("#tab-tips").classList.add("hide");
  const store = save === undefined ? {} : { "coffee-ghor-v1": save }, timers = [];
  const window = { document, heard, timers, innerWidth: 390, innerHeight: 844, console: { ...console, error() {} }, btoa, atob, confirm: () => true, scrollTo() {}, addEventListener() {}, queueMicrotask() {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, navigator: { userAgent: "", platform: "" }, location: { protocol: "file:", origin: "null", hostname: "" },
    history: { pushState() {}, replaceState() {}, back() {}, state: null }, matchMedia: q => ({ matches: q.includes("reduced-motion") }), performance: { now: () => 0 }, requestAnimationFrame() {},
    setTimeout: fn => timers.push(fn), clearTimeout() {}, setInterval: () => 1, clearInterval() {}, structuredClone: v => JSON.parse(JSON.stringify(v)), CSS: { escape: String } };
  window.window = window;
  return window;
}
function boot(save, now = NOW) {
  const ctx = vm.createContext(stubPage(save));
  vm.runInContext(`globalThis.__now = ${now}; { const Real = Date; Date = class extends Real { constructor(...a){ if (a.length) super(...a); else super(__now); } static now(){ return __now; } }; }`, ctx);
  script.runInContext(ctx);
  return vm.runInContext(`({
    get S(){ return S }, set(json){ S = JSON.parse(json); }, at(t){ __now = t; }, eval: code => (0, eval)(code),
    recipe: id => RECIPES.find(r => r.id === id), plan, buildSteps, coffeeSource, missing, advice, normalize, stats, earned, special, nextMove, exportCode, importCode, md, fmt, whenText, dayKey, catProgress,
    entryXP, unrated, renderSetup, renderCook, renderLearn, renderInv, rateBlock, onTap, ic, starRow, html: id => document.querySelector(id).innerHTML,
    tap(dataset, seg){ onTap({}, { dataset, disabled:false, id:dataset.id || "", closest: () => seg ? { dataset:{ seg } } : null }); },
    change(target){ document_heard("change").forEach(f => f({ target })); },
    get win(){ return win }, get draft(){ return rateDraft }, clearDraft(){ rateDraft = null; win = null; }, get quiz(){ return quiz }
  })`.replace("document_heard(\"change\")", "heard.change"), ctx);
}
const app = boot(JSON.stringify({ setupDone: true, installSeen: true, seenLearn: true, appWelcomed: true }));

/* ---------- Comparing ---------- */
let compared = 0;
after(() => console.log(`# ${compared.toLocaleString("en-US")} comparisons between app.js and src/core`));
/** One string for any value: keeps undefined, NaN, -0 and Sets apart, ignores key order and which VM made it. */
const canon = v => {
  if (v === null || typeof v === "boolean") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v !== "object") return Object.is(v, -0) ? "-0" : `${typeof v}:${v}`;
  if (Array.isArray(v)) return `[${v.map(canon).join()}]`;
  if (Object.prototype.toString.call(v) === "[object Set]") return `Set[${[...v].map(canon).join()}]`;
  return `{${Object.keys(v).sort().map(k => k + ":" + canon(v[k])).join()}}`;
};
const check = (a, b, what) => { compared++; if (a === b) return; // show where they part, not two walls of text
  let i = 0; while (a[i] === b[i]) i++;
  const near = x => x.slice(Math.max(0, i - 60), i + 60);
  assert.fail(`${typeof what === "function" ? what() : what ?? "different"}\n  port:    ...${near(a)}\n  web app: ...${near(b)}`); };
const same = (port, web, what) => check(canon(port), canon(web), what);
/** The same JSON, key order too: progress codes are made from it. */
const sameJSON = (port, web, what) => check(JSON.stringify(port), JSON.stringify(web), what);
const outcome = fn => { try { return { value: fn() }; } catch { return "throws"; } };
const freeze = v => { if (v && typeof v === "object" && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(freeze); } return v; };
/** Puts both sides in this state. The port's copy is frozen, so any reducer that edits its input throws. */
const use = S => { const json = JSON.stringify(S); app.set(json); return freeze(JSON.parse(json)); };
const make = (over = {}) => { const d = core.defaults(); return { ...d, setupDone: true, installSeen: true, seenLearn: true, appWelcomed: true, ...over, inv: { ...d.inv, ...over.inv } }; };

let seed = 20261230;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)], int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)), chance = p => rnd() < p;
const IDS = core.RECIPES.map(r => r.id), PANTRY = Object.keys(core.DEFAULTS.inv), ISSUES = Object.keys(core.ISSUES), LESSONS = core.CATS.flatMap(c => c.lessons.map(l => l.id)), DAY = 864e5;

const randomEntry = t => { const cups = chance(.4) ? Array.from({ length: int(1, 5) }, () => ({ rating: int(1, 5), issues: ISSUES.filter(() => chance(.2)) })) : null;
  return { d: pick(IDS), n: int(1, 8), t, rating: cups ? Math.round(cups.reduce((a, c) => a + c.rating, 0) / cups.length * 10) / 10 : chance(.6) ? int(1, 5) : 0, issues: cups ? [...new Set(cups.flatMap(c => c.issues))] : ISSUES.filter(() => chance(.1)),
    ...(cups ? { ratings: cups } : {}), ...(chance(.2) ? { bonus: 25 } : {}) }; };
const randomLog = (n, now) => { const ts = new Set(); while (ts.size < n) ts.add(now - int(0, chance(.6) ? 6 * DAY : 90 * DAY)); return [...ts].sort((a, b) => a - b).map(randomEntry); };
const randomKitchen = () => { const m = pick(core.MOKA_SIZES), own = chance(.2); return {
  drink: pick(IDS), people: int(1, 20), strength: pick(["halka", "normal", "kora"]), sweet: pick(["none", "kom", "normal", "beshi"]), source: pick(["auto", "beans", "ground"]), roast: pick(Object.keys(core.ROASTS)),
  grinder: chance(.7) ? "ok" : pick(["check", "broken"]), grinderType: pick(["electric", "manual", "none"]), mokaSize: m, mokaWater: own ? int(50, 600) : core.MOKA[m][0], mokaCoffee: own ? int(5, 60) : core.MOKA[m][1],
  yieldPct: chance(.7) ? 88 : int(50, 100), pitcher: chance(.8) ? pick(core.PITCHERS) : int(100, 2000), lang: pick(["en", "bn"]), inv: Object.fromEntries(PANTRY.map(k => [k, chance(.65)])) }; };
const randomProgress = now => ({ log: randomLog(chance(.15) ? 0 : int(1, 30), now), learned: Object.fromEntries((chance(.2) ? LESSONS : LESSONS.filter(() => chance(.4))).map(id => [id, true])),
  quiz: Object.fromEntries(core.CATS.filter(() => chance(.6)).map(c => [c.id, chance(.4) ? 3 : int(0, 3)])), badges: core.BADGES.map(b => b.id).filter(() => chance(.2)), seenBadges: chance(.5) ? null : core.BADGES.map(b => b.id).filter(() => chance(.3)),
  past: chance(.7) ? { xp: 0, cups: 0, milk: 0, specials: 0, drinks: [] } : { xp: int(0, 900), cups: int(1, 50), milk: int(0, 9), specials: int(0, 4), drinks: IDS.filter(() => chance(.3)) } });

const compareDrink = (S, id, what) => {
  const r = core.recipeById(id), w = app.recipe(id), p = core.plan(S, r), wp = app.plan(w), say = part => () => `${part}: ${what()}`;
  same(p, wp, say("plan"));
  same(core.buildSteps(S, r, p, "en"), app.buildSteps(w, wp, "en"), say("steps en"));
  same(core.buildSteps(S, r, p, "bn"), app.buildSteps(w, wp, "bn"), say("steps bn"));
  same(core.missing(S, r), app.missing(w), say("missing"));
  same(core.coffeeSource(S), app.coffeeSource(), say("coffeeSource"));
};
const table = name => app.eval(name);

/* ---------- Words and numbers ---------- */
test("tables: drinks, roasts, pantry, equipment, levels, defaults", () => {
  for (const n of ["RECIPES", "STRENGTH", "STRENGTH_LBL", "SWEET", "SWEET_LBL", "ROASTS", "BLACK", "INGREDIENTS", "TOOLS", "MOKA", "PITCHERS", "GRINDERS", "LEVELS", "SPECIAL_XP", "LOG_MAX", "DEFAULTS", "INTRO"]) sameJSON(core[n], table(n), n);
  same(core.STORAGE_KEY, table("KEY"), "storage key");
  same(core.BADGES.map(b => [b.id, b.icon, b.name, b.desc]), table("BADGES").map(b => b.slice(0, 4)), "badges");
  same(Object.entries(core.ISSUES).map(([k, [l, ok]]) => [k, l, core.RECIPES.map(r => ok(r))]), Object.entries(table("ISSUES")).map(([k, [l, ok]]) => [k, l, table("RECIPES").map(r => !!ok(r))]), "issue chips");
});

test("lessons and quizzes, word for word", () => {
  const web = table("CATS"), html = segs => segs.map(s => (s.bold ? `<b>${s.text}</b>` : s.text)).join("");
  same(core.CATS.map(c => ({ ...c, lessons: c.lessons.map(l => ({ id: l.id, t: l.t, b: l.body.map(x => (x.type === "p" ? `<p>${html(x.segments)}</p>` : `<ul>${x.items.map(i => `<li>${html(i)}</li>`).join("")}</ul>`)).join("") })) })), web, "CATS");
  for (const c of core.CATS) for (const l of c.lessons) for (const s of l.body.flatMap(x => (x.type === "p" ? x.segments : x.items.flat()))) assert.ok(s.text && !/[<>]|&\w+;/.test(s.text), `markup left in ${l.id}: ${s.text}`);
});

/* ---------- Recipes ---------- */
test("plan and steps: the 12,096 combinations of tests/coffee-eval.js, in both languages", () => {
  let cases = 0;
  for (const id of IDS) for (const people of [1, 2, 3, 4, 6, 8]) for (const strength of ["halka", "normal", "kora"]) for (const roast of ["light", "medium", "dark"])
    for (const kit of [{ scale: false, kettle: true, thermo: false, flask: true }, { scale: true, kettle: false, thermo: true, flask: false }])
      for (const eq of [{ moka: 6, pitcher: 350, g: "electric" }, { moka: 3, pitcher: 350, g: "manual" }, { moka: 12, pitcher: 600, g: "electric" }, { moka: 1, pitcher: 1000, g: "manual" }]) for (const sweet of ["none", "normal"]) {
        const S = use(make({ drink: id, people, strength, roast, sweet, grinderType: eq.g, pitcher: eq.pitcher, mokaSize: eq.moka, mokaWater: core.MOKA[eq.moka][0], mokaCoffee: core.MOKA[eq.moka][1],
          inv: { instant: true, cocoa: true, ice: true, blender: true, butterscotch: true, cookies: true, ...kit } }));
        compareDrink(S, id, () => JSON.stringify([id, people, strength, roast, sweet, kit, eq])); cases++;
      }
  assert.equal(cases, 12096);
});

test("plan and steps: every pantry switch that changes them, on every drink", () => {
  const flags = ["beans", "ground", "kettle", "scale", "thermo", "flask", "vanilla", "cream", "cinnamon", "condensed"];
  for (let bits = 0; bits < 1 << flags.length; bits++) { const S = use(make({ people: 1 + (bits % 7), inv: Object.fromEntries(flags.map((k, i) => [k, !!(bits >> i & 1)])) }));
    for (const id of IDS) compareDrink(S, id, () => `${id} pantry ${bits.toString(2)}`); }
});

test("plan and steps: 8,000 random kitchens", () => {
  for (let i = 0; i < 8000; i++) { const S = use(make(randomKitchen())); compareDrink(S, S.drink, () => JSON.stringify(S)); }
});

test("advice for every issue, drink, language, strength, sugar, roast and grinder", () => {
  for (const lang of ["en", "bn"]) for (const strength of ["halka", "normal", "kora"]) for (const sweet of ["none", "kom", "normal", "beshi"]) for (const roast of Object.keys(core.ROASTS)) for (const grinderType of ["electric", "manual", "none"]) {
    const S = use(make({ lang, strength, sweet, roast, grinderType }));
    for (const r of core.RECIPES) for (const k of ISSUES) same(core.advice(S, k, r), app.advice(k, app.recipe(r.id)), () => [k, r.id, lang, strength, sweet, roast, grinderType].join(" "));
  }
});

/* ---------- Saved data ---------- */
const XSS = '<img src=x onerror="window.__pwned=1">';
const junk = [null, true, false, 0, 1, -1, 3.7, 1e300, "", " ", "7", "1e9", "latte", XSS, "__proto__", "constructor", [], [6], {}, { rating: 4 }, ["bitter", "bitter", "toString", 5], "2026-01-01"];
const anyJunk = () => structuredClone(pick(junk));
const hostile = [null, 5, "x", [], {}, { log: null }, { grinderType: "turbo", roast: "__proto__" }, { people: 3e6, log: [{ d: "latte", t: 5, n: 3e6, rating: 0 }] },
  { setupDone: true, drink: XSS, mokaWater: XSS, pitcher: XSS, people: "1e9", lang: XSS, inv: { milk: "<b>", ice: true, evil: true } },
  { mokaWater: 210 }, { mokaWater: 120, mokaCoffee: 13 }, { mokaWater: 175 }, { mokaSize: "9" }, { mokaSize: 5, mokaWater: 460 }, { mokaSize: "constructor" }, { mokaSize: "constructor", mokaWater: 200 },
  { v: 1, drink: "latte", people: 3, strength: "kora", sweet: "beshi", inv: { beans: true, ground: true }, log: [{ d: "latte", n: 2, t: 1700000000000, rating: 4 }] },
  { log: [{ d: "latte", t: 9, rating: 4, ratings: "x", issues: ["bitter", "nope", "bitter"] }, { d: "latte", t: 9, rating: "4.5" }, { d: "nope", t: 1 }, { d: "moka", t: 9, ratings: [{ rating: 9, issues: ["sour", "sour"] }, null, { rating: 0 }, { rating: "2" }] }, { d: "moka", t: 0 }, { d: "moka", t: 3, bonus: 25 }, { d: "moka", t: 2, bonus: 9999 }] },
  { learned: { d1: true, fake: true, m1: 1 }, quiz: { drinks: 1e300, nope: 5, moka: -2, milk: "2" }, past: { xp: -5, cups: 1e99, drinks: [XSS, "latte", "latte"] }, badges: [XSS, "first", "first"], seenBadges: ["first", 3] },
  { log: Array.from({ length: 450 }, (_, i) => ({ d: IDS[i % 14], n: 2, t: 1e12 + (i * 7919) % 450 * 1000, rating: i % 6, issues: [], ...(i % 9 ? {} : { bonus: 25 }) })) }];

test("normalize: hostile, broken and old saves", () => {
  const gate = s => { const json = JSON.stringify(s); same(outcome(() => core.normalize(freeze(JSON.parse(json)))), outcome(() => app.normalize(app.eval("JSON.parse")(json))), json); };
  hostile.forEach(gate);
  gate(JSON.parse('{"inv":{"__proto__":{"ice":true}},"learned":{"__proto__":{"d1":true}},"__proto__":{"people":9}}'));
  const keys = Object.keys(core.DEFAULTS);
  for (const k of keys) for (const v of junk) gate({ [k]: v });
  for (let i = 0; i < 4000; i++) { const s = { ...make(randomKitchen()), ...randomProgress(NOW) };
    for (let j = int(1, 6); j--;) { const k = pick(keys); chance(.2) ? delete s[k] : s[k] = anyJunk(); }
    if (Array.isArray(s.log) && s.log.length) for (let j = int(0, 4); j--;) { const x = { ...pick(s.log) }; x[pick(["d", "n", "t", "rating", "issues", "ratings", "bonus"])] = anyJunk(); s.log.push(chance(.1) ? anyJunk() : x); }
    if (s.past && typeof s.past === "object") s.past = { ...s.past, [pick(["xp", "cups", "milk", "specials", "drinks"])]: anyJunk() };
    gate(s); }
});

test("opening a save: the same state the web app starts with", () => {
  const open = json => { const a = boot(json === null ? undefined : json); sameJSON(core.loadState(json, NOW), a.S, `boot ${json}`); };
  [null, "", "{{{", "null", "5"].forEach(open);
  hostile.forEach(s => open(JSON.stringify(s)));
  for (const view of ["pick", "setup", "cook", "done"]) for (const step of [0, 3, 60]) open(JSON.stringify(make({ view, step, ...randomProgress(NOW) })));
  for (let i = 0; i < 40; i++) open(JSON.stringify({ ...make(randomKitchen()), ...randomProgress(NOW), view: pick(["pick", "setup", "cook", "done"]), step: int(0, 12) }));
});

test("progress codes: identical out, and in from either side", () => {
  const codes = [];
  for (let i = 0; i < 400; i++) { const S = use({ ...make(randomKitchen()), ...randomProgress(NOW) }), mine = core.exportCode(S); same(mine, app.exportCode(), "exportCode"); codes.push(mine); }
  const enc = d => "CG1." + Buffer.from(typeof d === "string" ? d : JSON.stringify(d)).toString("base64"), raw = (...bytes) => "CG1." + Buffer.from(bytes).toString("base64");
  const bad = [...hostile.map(d => enc({ v: 1, ...d, set: d })), enc({ v: 2 }), enc([]), enc("not json"), enc({ v: 1, note: "ঘর ☕ 😀 é", set: { drink: "latte", people: 4 } }), enc({ v: 1, set: { mokaSize: "constructor" } }), enc({ v: 1, set: { mokaSize: "constructor", mokaWater: null } }),
    raw(0x22, 0xff, 0x22), raw(0x22, 0xc0, 0x80, 0x22), raw(0x22, 0xed, 0xa0, 0x80, 0x22), raw(0x7b, 0xe0, 0xa6), "", "CG1.", "CG1.A", "CG1.=", "CG1.AA=A", "CG1.AAAA====", "hello", null, 42];
  const one = codes[0], variants = [one.replace(/=+$/, ""), one + "=", one.slice(0, 40) + "\n  " + one.slice(40), "Here is my code: " + one + " ok?", one.slice(0, -9), one.slice(0, 80) + "*" + one.slice(80), one.toLowerCase(),
    // What chat apps do to a pasted code: byte order marks, odd spaces, curly quotes, direction marks, line breaks, quoting, doubling
    "\ufeff" + one, one.slice(0, 50) + "\u00a0\u2003" + one.slice(50), one.slice(0, 50) + "\u200b" + one.slice(50), "\u201c" + one + "\u201d", "\u202b" + one + "\u202c", one.replace(/(.{76})/g, "$1\r\n"), one.replace(/(.{76})/g, "$1\n> "), one + " " + one, one.replace(/\+/g, "-").replace(/\//g, "_"), one.replace("CG1", "\uff23\uff271")];
  const land = (code, i) => { const S = use({ ...make(randomKitchen()), ...randomProgress(NOW) }), got = core.importCode(S, code, NOW), n = app.importCode(code);
    same(got ? got.count : null, n, `import count ${i}`); if (got) sameJSON(got.state, app.S, `import ${i}`); else same(S, app.S, `refused code left state alone ${i}`); };
  [...codes, ...bad, ...variants, ...variants.map(v => v.replace(/=+/g, ""))].forEach(land);
  // A full round trip, web to native and back, keeps every byte
  for (const code of codes.slice(0, 60)) { const fresh = core.importCode(freeze(core.defaults()), code, NOW).state; app.set(core.saveState(fresh)); same(core.exportCode(fresh), app.exportCode(), "round trip"); }
  for (let i = 0; i < 300; i++) { const text = Array.from({ length: int(0, 40) }, () => String.fromCodePoint(pick([int(0, 127), int(128, 0xd7ff), int(0xe000, 0xffff), int(0x10000, 0x10ffff)]))).join("");
    same(core.toBase64(text), Buffer.from(text).toString("base64"), "base64"); same(core.fromBase64(core.toBase64(text)), text, "base64 back"); }
});

/* ---------- Progress ---------- */
const mapMove = m => ({ txt: m.txt, xp: m.xp, attr: ({ rate: a => `data-rate-log="${a.t}"`, drink: a => `data-goto-drink="${a.drink}"`, lesson: a => `data-cat="${a.cat}" data-open="${a.lesson}"`, quiz: a => `data-cat="${a.cat}"` })[m.action.type](m.action) });
const compareProgress = (S, now) => {
  app.at(now); const st = app.stats(), what = () => `${new Date(now).toISOString()} ${process.env.TZ || ""} ${JSON.stringify(S)}`;
  same(core.stats(S, now), st, what); same(core.earned(S, now), app.earned(st), what);
  const sp = core.special(S, now), w = app.special(); same(sp && { r: sp.r.id, done: sp.done }, w && { r: w.r.id, done: w.done }, what);
  same(mapMove(core.nextMove(S, now)), app.nextMove(), what); same(core.unrated(S), app.unrated(), what);
  for (const x of S.log) same(core.entryXP(x), app.entryXP(x), what);
};
test("stats, badges, today's special and next move, over dates and time zones", () => {
  const tz = process.env.TZ;
  try {
    for (const zone of ["UTC", "Asia/Dhaka", "America/New_York", "Pacific/Auckland", "Pacific/Apia"]) {
      process.env.TZ = zone;
      for (let i = 0; i < 730; i++) { const now = Date.UTC(2026, 0, 1, int(0, 23), int(0, 59)) + i * DAY; app.at(now); same(core.dayKey(now), app.dayKey(now), zone);
        const S = use(make({ ...(i % 3 ? {} : randomKitchen()), ...(i % 5 ? {} : randomProgress(now)) })); compareProgress(S, now); }
      for (let i = 0; i < 400; i++) { const now = Date.UTC(2026, int(0, 23), int(1, 28), int(0, 23), int(0, 59)); compareProgress(use({ ...make(randomKitchen()), ...randomProgress(now) }), now); }
      for (const t of [1, 1e12, 4102444800000]) same(core.dayKey(t), app.dayKey(t), `${zone} ${t}`);
    }
    // Every branch of the next move
    process.env.TZ = "UTC"; const all = Object.fromEntries(LESSONS.map(id => [id, true])), full = Object.fromEntries(PANTRY.map(k => [k, true])), quiz = Object.fromEntries(core.CATS.map(c => [c.id, 3])), log = IDS.map((d, i) => ({ d, n: 1, t: NOW - i - 1, rating: 4, issues: [] })).reverse(), seen = new Set();
    const none = { inv: Object.fromEntries(PANTRY.map(k => [k, false])) };
    for (const S of [make(), make({ log: [{ d: "latte", n: 1, t: 5, rating: 0, issues: [] }] }), make({ log: log.slice(0, 1) }), make({ log, ...none }), make({ log: log.slice(0, 1), learned: all, inv: full, }), make({ log: [{ ...log[0], bonus: 25, t: NOW - 60000 }], learned: all, inv: full }), make({ log, learned: all, ...none }), make({ log, learned: all, quiz, ...none })]) {
      const F = use(S); compareProgress(F, NOW); seen.add(core.nextMove(F, NOW).txt.split(" ")[0]); }
    same([...seen].sort(), ["Ace", "Make", "Rate", "Read", "Try"], "all kinds of move seen");
  } finally { if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz; }
});

test("XP rewards: level up, new badges, folding a long log", () => {
  app.eval(`globalThis.__said = []; toast = (i, t) => __said.push(t); winCard = c => __said.push(c); globalThis.__announce = announce; globalThis.__res = null; announce = r => { __res = r; }`);
  const mine = R => { const { toast, card } = core.announcement(R); return [...(toast ? [toast] : []), ...(card ? [{ ...card, more: card.more.map(m => [m.icon, m.text]) }] : [])]; };
  const reward = (R, w, what) => { same({ ...R, badges: R.badges.map(b => b.id) }, { ...w, badges: w.badges.map(b => b[0]) }, what);
    app.eval("__said.length = 0; timers.length = 0"); app.eval("__announce")(w); app.eval("timers.splice(0).forEach(f => f())"); same(mine(R), app.eval("__said.map(x => typeof x === 'string' ? x : { more: [], ...x })"), what); };
  app.at(NOW);
  const ups = { drink: 0, badge: 0, bonus: 0 };
  // Finish a drink, rate it, take a fix, all through the web app's own buttons
  for (let i = 0; i < 1200; i++) {
    const long = i % 60 === 0, base = { ...make(randomKitchen()), ...randomProgress(NOW), view: "cook" };
    if (long) base.log = Array.from({ length: 400 + (i % 2) }, (_, k) => randomEntry(NOW - (402 - k) * 60000));
    if (i % 7 === 0 && base.log.length) base.log[base.log.length - 1].t = NOW + 5000; // a clock that went backwards
    if (i % 4 === 0) { base.inv = Object.fromEntries(PANTRY.map(k => [k, true])); base.drink = core.special(base, NOW)?.r.id ?? base.drink; }
    const S0 = use(base); app.clearDraft();
    const at = core.cookView(S0).steps.length - 1, S = use({ ...S0, step: at });
    assert.deepEqual(core.moveStep(S, 1), { state: S, finished: true });
    const F = core.finishDrink(S, NOW); app.tap({ nav: "1" });
    sameJSON(F.state, app.S, "finished state"); reward(F.reward, app.win.res, "finish reward"); same(F.lines.map(l => [l.icon, l.text, l.xp]), app.win.lines, "finish lines"); same(F.entry, app.S.log.at(-1), "entry");
    ups.drink += F.reward.up; ups.badge += F.reward.badges.length; ups.bonus += !!F.entry.bonus;
    const html = app.html("#tab-make"), pct = core.levelPct(F.reward.b); assert.ok(html.includes(`--to:${pct}%`), "level bar"); compared++;
    // Rate it, one person at a time
    let D = core.newDraft(F.entry), St = freeze(F.state); const stop = int(1, D.n);
    for (let k = 0; k < stop; k++) {
      const stars = int(1, 5); if (chance(.3)) { const id = pick(ISSUES); D = core.draftIssue(D, id); app.tap({ issue: id }); }
      D = core.draftStar(D, stars); app.tap({ star: String(stars) });
      if (stars < 5) for (const id of ISSUES) if (chance(.3)) { D = core.draftIssue(D, id); app.tap({ issue: id }); if (chance(.1)) { D = core.draftIssue(D, id); app.tap({ issue: id }); } }
      const step = core.draftNext(D); D = step.draft; app.tap({ rate: "" }); same(step.complete, k + 1 >= D.n, "everyone asked");
    }
    if (stop < D.n) app.tap({ rateFinish: "" });
    const R = core.rateDrink(St, D.t, D.done, NOW); sameJSON(R.state, app.S, "rated state"); reward(R.reward, app.eval("__res"), "rating reward");
    D = { ...D, saved: true };
    // The advice block, rebuilt from data, is the web app's to the letter
    const r = core.recipe(R.state), block = St => { const s = core.ratingSummary(St, r, D.done), saved = `<span class="small" style="color:var(--ok);font-weight:700">${app.ic("check")} ${s.savedText}</span>`;
      return [s.heading, `<div class="advice">${s.message ? `<div class="note n-tip"><b>${s.message.t}</b>${s.message.d}</div>` : s.advice.map(a => `<div class="note n-tip">${a.said ? `<span class="said">${a.said}</span>` : ""}<b>${a.t}</b>${a.d}${D.applied.includes(a.issue) ? "<br>" + saved : a.fix ? `<br><button class="apply" data-fix="${a.issue}:${a.fix[0]}:${a.fix[1]}">${app.ic("refresh")}${a.fix[2]}</button>` : ""}</div>`).join("")}</div>`]; };
    const web = () => { const h = app.rateBlock(app.recipe(r.id), app.draft); return [h.match(/<h4[^>]*>(.*?)<\/h4>/)[1], h.slice(h.indexOf('<div class="advice">'))]; };
    same(block(R.state), web(), "rating summary");
    const fixable = core.ratingSummary(R.state, r, D.done).advice.find(a => a.fix);
    if (fixable) { const X = core.applyFix(R.state, fixable.fix); app.tap({ fix: `${fixable.issue}:${fixable.fix[0]}:${fixable.fix[1]}` }); sameJSON(X, app.S, "fix applied"); D = { ...D, applied: [fixable.issue] }; same(block(X), web(), "after the fix"); }
  }
  assert.ok(ups.drink > 10 && ups.badge > 50 && ups.bonus > 50, `level ups, badges and bonuses were all exercised: ${JSON.stringify(ups)}`);
  // Lessons and quizzes
  for (let i = 0; i < 400; i++) {
    const S = use({ ...make(randomKitchen()), ...randomProgress(NOW) }), c = pick(core.CATS), id = pick(c.lessons).id;
    app.tap({ cat: c.id }); app.tap({ got: id }); const L = core.learnLesson(S, id, NOW); sameJSON(L.state, app.S, "lesson learned"); reward(L.reward, app.eval("__res"), "lesson reward");
    const picks = c.quiz.map(() => int(0, 2)); app.tap({ quiz: "start" }); for (const k of picks) { app.tap({ ans: String(k) }); app.tap({ quiz: "next" }); }
    const score = core.scoreQuiz(c, picks); same(score, app.quiz.score, "quiz score"); const Q = core.finishQuiz(freeze(L.state), c.id, score, NOW); sameJSON(Q.state, app.S, "quiz done"); reward(Q.reward, app.eval("__res"), "quiz reward");
    for (const k of core.CATS) { const p = core.catProgress(Q.state, k); same([p.done, p.total], app.catProgress(table("CATS").find(x => x.id === k.id)), "lesson progress"); }
    app.tap({ cat: "" });
  }
  // Rating an entry that is gone changes nothing
  const S = use(make(randomProgress(NOW))), none = core.rateDrink(S, 12345, [{ rating: 5, issues: [] }], NOW); same(none.state.log, S.log); same(none.reward.gained, 0);
});

/* ---------- Screens as data ---------- */
test("setup screen: options, notes, You'll need, start button", () => {
  const rows = h => [...h.matchAll(/<li><span>(.*?)<\/span><b>(.*?)<\/b><\/li>/g)].map(m => [m[1], m[2]]);
  for (let i = 0; i < 6000; i++) {
    const S = use({ ...make(randomKitchen()), ...(i % 2 ? randomProgress(NOW) : {}), view: "setup", step: chance(.5) ? 0 : int(0, 16) }), v = core.setupView(S), what = JSON.stringify(S);
    app.renderSetup(); const h = app.html("#tab-make");
    same(v.need.map(x => [x.label, x.value]), rows(h.slice(h.indexOf('<ul class="need">'))), what);
    same(["strength", "roast", "sweet", "source"].filter(k => v.options[k]), ["strength", "roast", "sweet", "source"].filter(k => h.includes(`data-seg="${k}"`)), what);
    if (v.options.source) for (const [k, l] of Object.entries(core.SOURCE_LBL)) assert.ok(h.includes(`<button data-v="${k}" class="${S.source === k ? "on" : ""}" aria-pressed="${S.source === k}">${l}</button>`), what);
    const notes = [...(v.last ? [`<div class="note n-last"><b>Last time ${app.starRow(v.last.rating)}${v.last.detail ? " " + v.last.detail : ""}</b>${v.last.text}</div>`] : []), ...v.notes.map(n => `<div class="note n-${n.kind}"><b>${n.title}</b>${n.kind === "tip" ? "" : " "}${n.text}</div>`)];
    same(notes, [...h.matchAll(/<div class="note n-.*?<\/div>/g)].map(m => m[0]), what);
    const cta = h.match(/<button data-start (disabled)?>.*?<\/svg><span>(.*?)<small>(.*?)<\/small>/); same([v.start.enabled, v.start.label, v.start.note], [!cta[1], cta[2], cta[3]], what); same(v.resumeStep !== null, h.includes("data-restart"), what);
  }
});

test("step screen: moving through the steps, bold text, timers", () => {
  for (let i = 0; i < 400; i++) {
    let S = use({ ...make(randomKitchen()), view: "setup", step: chance(.5) ? 0 : int(0, 20) });
    app.tap({ start: "" }); S = freeze(core.goView(S, "cook")); sameJSON(S, app.S, "start");
    for (let k = 0; k < 14; k++) {
      const v = core.cookView(S); same(v.index, S.step, "step in range");
      const h = app.html("#tab-make"); assert.ok(h.includes(`<h3>${v.step.t}</h3><p>${core.parseBold(v.step.d).map(s => (s.bold ? `<strong>${s.text}</strong>` : s.text)).join("")}</p>`), "step text"); assert.ok(h.includes(`>${v.index + 1}/${v.steps.length}<`), "step count");
      if (v.step.timer) assert.ok(h.includes(`id="tbv">${core.formatTimer(v.step.timer)}<`), "timer"); assert.equal(v.last, h.includes('class="next fin"')); compared += 4;
      const by = chance(.25) ? -1 : 1; if (by > 0 && v.last) break;
      const m = core.moveStep(S, by); app.tap({ nav: String(by) }); same(m.finished, false); S = freeze(m.state); sameJSON(S, app.S, "nav");
    }
    app.tap({ go: "setup" }); S = freeze(core.goView(S, "setup")); sameJSON(S, app.S, "exit keeps the step");
    if (chance(.3)) { app.tap({ restart: "" }); sameJSON(core.restart(S), app.S, "restart"); } else if (chance(.5)) { app.tap({ go: "pick" }); sameJSON(core.goView(S, "pick"), app.S, "back to the list"); } else { app.tap({ again: "" }); sameJSON(core.makeAgain(S), app.S, "again"); }
  }
  for (let s = 0; s <= 700; s++) same(core.formatTimer(s), app.fmt(s));
  for (const t of ["", "plain", "**a**", "a **b** c **d**", "****", "**x", "a ** b ** c", "**a****b**"]) same(core.parseBold(t).map(s => (s.bold ? `<strong>${s.text}</strong>` : s.text)).join(""), app.md(t), t);
  same(core.plainText("a **b** c"), "a b c");
});

test("mid-recipe changes, double taps and a second look keep the web app's state", () => {
  app.at(NOW); let moved = 0;
  const cooking = () => { const S = { ...make(randomKitchen()), ...randomProgress(NOW), view: "cook", step: chance(.7) ? 99 : int(0, 12) }; return use(core.clampStep(S)); };
  for (let i = 0; i < 1500; i++) {
    // Change the kitchen from Pantry while a drink is half made, then go back to it or leave it
    const S = cooking(), k = pick(PANTRY), size = pick(core.MOKA_SIZES), type = pick(["electric", "manual", "none"]), ml = pick(core.PITCHERS), key = pick(Object.keys(core.TUNE)), lim = core.TUNE[key], v = String(int(lim.min, lim.max));
    const [port, web] = pick([
      [S => core.togglePantry(S, k), S => app.change({ dataset: { inv: k }, checked: !S.inv[k], id: "" })], [S => core.setMoka(S, size), () => app.change({ dataset: { moka: "" }, id: "", value: String(size) })],
      [S => core.setGrinderType(S, type), () => app.tap({ gtype: type })], [S => core.setGrinderStatus(S, "broken"), () => app.change({ dataset: {}, id: "grinder", value: "broken" })],
      [S => core.setPitcher(S, ml), () => app.change({ dataset: { pitcher: "" }, id: "", value: String(ml) })], [S => core.setTune(S, key, v), () => app.change({ dataset: { set: key }, id: "", value: v, min: String(lim.min), max: String(lim.max) })]]);
    web(S); let P = freeze(port(S)); sameJSON(P, app.S, port.toString()); moved += P.step !== S.step;
    app.tap({ go: "setup" }); P = freeze(core.goView(P, "setup")); sameJSON(P, app.S, "exit after a kitchen change");
    const label = app.html("#tab-make").match(/<button data-start (?:disabled)?>.*?<\/svg><span>(.*?)<small>/)[1]; same(core.setupView(P).start.label, label, "the button after a kitchen change");
  }
  assert.ok(moved > 10, `a kitchen change shortened the recipe under the cook: ${moved}`);
  // A fix taken from Learn's rating sheet while another drink is half made
  for (let i = 0; i < 400; i++) { const S = cooking(), fix = pick([["strength", "halka"], ["strength", "kora"], ["sweet", "none"], ["sweet", "beshi"]]); if (!S.log.length) continue;
    app.eval("showTab")("tips"); app.tap({ rateLog: String(S.log[0].t) }); app.tap({ fix: `weak:${fix[0]}:${fix[1]}` }); app.tap({ sheetClose: "" }); app.eval("showTab")("make");
    same({ ...core.applyFix(S, [...fix, ""]), seenBadges: null }, { ...app.S, seenBadges: null }, "fix while cooking"); }
  // Finish tapped twice: one drink, not two
  for (let i = 0; i < 100; i++) { const S = use({ ...cooking(), step: 99 }); app.clearDraft(); app.tap({ go: "done" }); const F = core.finishDrink(S, NOW); same(F.state.log, app.S.log, "finished once");
    app.tap({ go: "done" }); same(core.finishDrink(freeze(F.state), NOW), null, "second tap"); same(F.state.log, app.S.log, "still once"); }
  for (const view of ["pick", "setup", "done"]) assert.equal(core.finishDrink(freeze(make({ view })), NOW), null);
  // Learn opened again with nothing new: the very same object, so nothing re-renders or saves
  const S = freeze(core.markBadgesSeen(freeze(make(randomProgress(NOW))), NOW)); assert.equal(core.markBadgesSeen(S, NOW), S);
  same(core.markBadgesSeen(freeze(make()), NOW).seenBadges, [], "nothing earned yet is still a first look");
  // Editing a draft must not reach into the log (the entry is frozen, so sharing would throw)
  const D = core.newDraft(freeze({ d: "latte", n: 2, t: 5, rating: 4, issues: ["weak"], ratings: [{ rating: 4, issues: ["weak"] }] })); D.done[0].issues.push("sour"); compared++;
});

test("streaks around midnight, where the clocks change at midnight", () => {
  const tz = process.env.TZ;
  try {
    // [zone, the day around which the clocks change]. In most of these 00:00 to 01:00 is skipped or repeated
    for (const [zone, y, m, d] of [["Africa/Cairo", 2026, 3, 24], ["Africa/Cairo", 2026, 9, 30], ["America/Havana", 2026, 2, 8], ["America/Havana", 2026, 10, 1], ["America/Santiago", 2026, 8, 6], ["Asia/Beirut", 2026, 2, 29], ["Asia/Dhaka", 2026, 11, 31], ["America/New_York", 2026, 2, 8], ["Australia/Lord_Howe", 2026, 9, 4]]) {
      process.env.TZ = zone;
      const at = (day, h, min) => new Date(y, m, d + day, h, min).getTime();
      const log = [-3, -2, -1, 0, 1].flatMap(day => [[0, 1], [23, 58]].map(([h, min], j) => ({ d: "latte", n: 1, t: at(day, h, min) + j, rating: 4, issues: [] })));
      for (let now = at(-1, 22, 0); now < at(3, 2, 0); now += 10 * 60000) {
        const mine = log.filter(x => x.t <= now), S = use(make({ log: mine })); compareProgress(S, now);
        const today = new Date(now), gone = Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(y, m, d - 3)) / DAY); // whole days since the first drink
        const s = core.stats(S, now); // counts today once a drink is made today, and yesterday still keeps it alive
        same(s.streak, s.madeToday ? gone + 1 : gone <= 5 ? gone : 0, `${zone} ${new Date(now)}`);
        for (const x of mine) if (core.dayKey(x.t) >= core.dayKey(now - DAY)) { const w = app.whenText(x.t); if (/day$/.test(w)) same(core.whenText(x.t, now), w, "when"); }
      }
    }
  } finally { if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz; app.at(NOW); }
});

test("choices, pantry and equipment: the same state after the same tap", () => {
  const go = (port, web, S0) => { const S = use(S0); web(S); sameJSON(port(S), app.S, web.toString()); };
  for (let i = 0; i < 150; i++) {
    const base = () => ({ ...make(randomKitchen()), ...randomProgress(NOW), view: "setup", step: int(0, 5) }), k = pick(PANTRY), id = pick(IDS), size = pick(core.MOKA_SIZES), type = pick(["electric", "manual", "none"]);
    go(S => core.selectDrink(S, id), () => app.tap({ drink: id }), { ...base(), view: "pick" });
    go(S => core.selectDrink(S, S.drink), S => app.tap({ gotoDrink: S.drink }), core.clampStep({ ...base(), view: pick(["pick", "setup", "cook"]) }));
    go(S => core.setPeople(S, S.people + 1), () => app.tap({ ppl: "1" }), base()); go(S => core.setPeople(S, S.people - 1), () => app.tap({ ppl: "-1" }), { ...base(), people: int(1, 2) }); go(S => core.setPeople(S, S.people + 1), () => app.tap({ ppl: "1" }), { ...base(), people: 20 });
    for (const [key, vals] of [["strength", ["halka", "normal", "kora"]], ["sweet", ["none", "beshi"]], ["roast", ["dark", "unknown"]], ["source", ["beans", "ground"]]]) { const v = pick(vals); go(S => core.setOption(S, key, v), () => app.tap({ v }, key), base()); }
    go(S => core.setLang(S, "bn"), () => app.tap({ lang: "bn" }), base());
    go(S => core.togglePantry(S, k), S => app.change({ dataset: { inv: k }, checked: !S.inv[k], id: "" }), base());
    go(S => core.setGrinderStatus(S, "broken"), () => app.change({ dataset: {}, id: "grinder", value: "broken" }), base());
    go(S => core.setMoka(S, size), () => app.change({ dataset: { moka: "" }, id: "", value: String(size) }), base()); go(S => core.setPitcher(S, 600), () => app.change({ dataset: { pitcher: "" }, id: "", value: "600" }), base());
    go(S => core.setGrinderType(S, type), () => app.tap({ gtype: type }), base());
    go(S => core.finishSetup(core.setPitcher(core.setGrinderType(core.setMoka(S, size), type, true), 500)), () => { app.tap({ onboard: "" }); app.tap({ onb: "moka", v: String(size) }); app.tap({ onb: "next" }); app.tap({ onb: "grind", v: type }); app.tap({ onb: "next" }); app.tap({ onb: "pitcher", v: "500" }); app.tap({ onb: "next" }); app.tap({ onb: "done" }); }, { ...base(), setupDone: false });
    go(core.resetSettings, () => app.tap({ id: "reset" }), base());
    for (const [key, t] of Object.entries(core.TUNE)) for (const raw of ["", "abc", "0.5", "72.6", "1e9", "-4"]) go(S => core.setTune(S, key, raw), () => app.change({ dataset: { set: key }, id: "", value: raw, min: String(t.min), max: String(t.max) }), base());
    const S = use(base()); app.renderInv(); const h = app.html("#tab-inv"), m = core.pitcherMarks(S.pitcher); assert.ok(h.includes(`thick up to ${m.thick} ml, silky up to ${m.light} ml`)); compared++;
    same(core.pitcherOptions(S), [...h.slice(h.indexOf("data-pitcher")).matchAll(/<option value="(\d+)" [a-z]*>\d+ ml/g)].map(x => +x[1]), "pitcher list");
    if (S.grinderType !== "none") for (const [g, l] of Object.entries(core.GRINDER_STATUS_LBL)) assert.ok(h.includes(`<option value="${g}" ${S.grinder === g ? "selected" : ""}>${l}</option>`));
    for (const [key, t] of Object.entries(core.TUNE)) assert.ok(h.includes(`<b>${t.label}</b><small>${t.note}</small></div></div><input type="number" min="${t.min}" max="${t.max}" data-set="${key}"`), key);
  }
});

test("Learn: new badges glow once, when-text, and restoring through the button", () => {
  app.at(NOW);
  for (let i = 0; i < 200; i++) {
    const S = use({ ...make(randomKitchen()), ...randomProgress(NOW), appWelcomed: false });
    app.eval("showTab")("tips"); const glow = [...app.html("#tab-tips").matchAll(/class="bdg\s+fresh".*?<b>(.*?)<\/b>/g)].map(m => m[1]);
    same(core.freshBadges(S, NOW).map(id => core.BADGES.find(b => b.id === id).name), glow, "fresh badges"); sameJSON(core.markBadgesSeen(S, NOW), app.S, "badges seen"); app.eval("showTab")("make");
    same(core.madeCounts(S), S.log.reduce((m, x) => ({ ...m, [x.d]: (m[x.d] || 0) + 1 }), {}), "made counts"); same(core.hasProgress(S), app.eval("hasProgress()"), "has progress");
  }
  for (const t of [NOW, NOW - DAY]) same(core.whenText(t, NOW), app.whenText(t));
  same(core.whenText(NOW - 5 * DAY, NOW), new Date(NOW - 5 * DAY).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }));
  const S = freeze({ ...core.defaults() }), code = core.exportCode(make(randomProgress(NOW)));
  assert.equal(core.restoreProgress(S, code, NOW).state.appWelcomed, true); assert.equal(core.restoreProgress(S, "nope", NOW), null);
});
