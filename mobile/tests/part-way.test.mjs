import assert from "node:assert/strict";
import test from "node:test";

process.removeAllListeners("warning"); // package.json has no "type", so Node warns about guessing ES modules
const core = await import("../src/core/index.ts");
const { atRisk, halfMade, halfWords } = await import("../src/store/kitchenRules.ts");
const { release, reviveHeld, withFix } = await import("../src/store/heldRules.ts");

const T = 1_700_000_000_000, H = 3_600_000;
const inv = Object.fromEntries(Object.keys(core.defaults().inv).map((k) => [k, true]));
const S = (more = {}) => ({ ...core.defaults(), setupDone: true, inv, ...more });
const at = (S, a) => core.buildSteps(S, core.recipe(S)).findIndex((s) => s.a === a);
/** Latte for 4, with the milk to heat next. */
const base = S({ drink: "latte", people: 4, view: "setup" }), latte = { ...base, step: at(base, "milk") };
const place = { drink: "latte", step: latte.step, people: 4, strength: "normal", sweet: "normal", roast: "medium", source: "auto", t: T };
const names = (list) => list.map((h) => h.drink);
const risk = (from, change, places = []) => names(atRisk(from, change(from), places, T));

test("another pot or jug is asked about while a drink is part way", () => {
  assert.ok(latte.step > 5);
  assert.deepEqual(risk(latte, (s) => core.setMoka(s, 3)), ["latte"]);
  assert.deepEqual(risk({ ...latte, view: "cook" }, (s) => core.setMoka(s, 3)), ["latte"]);
  assert.deepEqual(risk({ ...latte, step: 1 }, (s) => core.setTune(s, "mokaWater", 250)), ["latte"]);
  assert.deepEqual(risk({ ...latte, step: 0 }, (s) => core.setMoka(s, 3)), [], "at the first step nothing is lost");
  assert.deepEqual(risk({ ...latte, view: "done" }, (s) => core.setMoka(s, 3)), [], "it is finished");
  assert.deepEqual(risk(latte, (s) => core.setMoka(s, 6)), [], "the same pot");
});

test("so it is for a drink that waits while another one is open", () => {
  const moka = S({ drink: "moka", view: "setup" });
  assert.deepEqual(risk(moka, (s) => core.setMoka(s, 3), [place]), ["latte"]);
  assert.deepEqual(names(atRisk(moka, core.setMoka(moka, 3), [place], T + 3 * H)), [], "a cold one does not count");
  const both = atRisk({ ...latte, drink: "cappuccino", step: 6 }, core.setMoka({ ...latte, drink: "cappuccino", step: 6 }, 3), [place], T);
  assert.deepEqual(names(both), ["cappuccino", "latte"]);
  assert.match(halfWords(both), /^Cappuccino \(step 7 of \d+\) and Latte \(step \d+ of \d+\)$/);
});

test("what is behind it, or only worded in another way, is not asked about", () => {
  assert.deepEqual(risk(latte, (s) => core.setGrinderType(s, "manual")), [], "the coffee is ground");
  assert.deepEqual(risk({ ...latte, step: 1 }, (s) => core.setGrinderType(s, "manual")), ["latte"], "grinding it now");
  assert.deepEqual(risk({ ...latte, step: 1 }, (s) => core.setPantry(s, "beans", false)), ["latte"], "grinding becomes measuring");
  for (const id of ["milk", "scale", "kettle", "flask", "cinnamon", "ice"]) assert.deepEqual(risk({ ...latte, step: 3 }, (s) => core.setPantry(s, id, false)), [], id);
  assert.deepEqual(risk(latte, (s) => core.setLang(s, "bn")), []);
  assert.deepEqual(risk(latte, (s) => core.moveStep(s, -1).state), []);
  assert.deepEqual(risk(latte, (s) => core.selectDrink(s, "mocha")), []);
});

test("with another pot to come the way leads back to the water, so everything from there counts", () => {
  const many = { ...latte, people: 12 }, again = { ...many, step: at(many, "again") };
  assert.ok(again.step > 0);
  assert.deepEqual(risk(again, (s) => core.setTune(s, "mokaCoffee", 30)), ["latte"]);
  assert.deepEqual(risk(again, (s) => core.setGrinderType(s, "manual")), []);
});

test("a progress code asks in its own words", () => {
  const next = core.importCode(latte, core.exportCode(S({ mokaSize: 3, mokaWater: 150 })), T).state;
  assert.deepEqual(names(atRisk(latte, next, [place], T)), []);
  assert.deepEqual(names(halfMade(latte, [{ ...place, drink: "mocha" }], T)), ["latte", "mocha"]);
  assert.deepEqual(halfMade(S(), [], T), []);
});

/* ---------- Advice for next time ---------- */
const strong = ["strength", "kora", "Switch to Strong strength"];

test("advice waits until the drink that is part way is finished or started over", () => {
  const cook = { ...latte, view: "cook" }, held = [strong];
  const on = (from, to, waiting = false) => { const r = release(held, from, to, waiting); return [r.state.strength, r.held.length]; };
  assert.deepEqual(on(cook, core.moveStep(cook, -1).state), ["normal", 1], "it goes on");
  assert.deepEqual(on({ ...cook, step: 1 }, { ...cook, step: 0 }), ["normal", 1], "Back to step 1 is not starting over");
  assert.deepEqual(on(cook, core.goView(cook, "setup")), ["normal", 1], "Exit");
  assert.deepEqual(on(latte, core.goView(latte, "cook")), ["normal", 1], "Resume");
  assert.deepEqual(on(cook, core.finishDrink(cook, T).state), ["kora", 0]);
  assert.deepEqual(on(latte, core.restart(latte)), ["kora", 0]);
  assert.deepEqual(on(latte, core.setPeople(latte, 2)), ["kora", 0]);
  assert.deepEqual(on(latte, core.selectDrink(latte, "mocha"), true), ["kora", 1], "the next drink has it, and it is there after the one that waits");
});

test("what is chosen by hand afterwards counts more, and a code clears it", () => {
  const mild = core.setOption(latte, "strength", "halka");
  assert.deepEqual(release([strong], latte, mild, false), { state: mild, held: [] });
  const next = core.importCode(latte, core.exportCode(S()), T).state;
  assert.deepEqual(release([strong], latte, next, false), { state: next, held: [] });
});

test("one for each setting, and what was saved is not trusted", () => {
  const less = ["sweet", "kom", "x"], normal = ["strength", "normal", "y"];
  assert.deepEqual(withFix([strong, less], normal), [less, normal]);
  assert.deepEqual(reviveHeld(JSON.stringify([strong, less])), [["strength", "kora", ""], ["sweet", "kom", ""]]);
  for (const bad of [null, "", "{", "null", "{}", [null], [7], [["people", 9]], [["strength", "x"]], [["toString", "x"]], [["__proto__", "x"]]])
    assert.deepEqual(reviveHeld(typeof bad === "string" || !bad ? bad : JSON.stringify(bad)), [], JSON.stringify(bad));
});
