import assert from "node:assert/strict";
import test from "node:test";

process.removeAllListeners("warning"); // package.json has no "type", so Node warns about guessing ES modules
const core = await import("../src/core/index.ts");
const { atRisk, halfMade, halfWords } = await import("../src/store/kitchenRules.ts");
const { release, reviveHeld, withFix, withoutChosen } = await import("../src/store/heldRules.ts");

const { drinkPage, placeIn } = await import("../src/store/pageRules.ts");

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

test("advice waits until the drink that is part way is finished, or another one is picked", () => {
  const cook = { ...latte, view: "cook" }, held = [strong];
  const on = (from, to, waiting = false) => { const r = release(held, from, to, waiting); return [r.state.strength, r.held.length]; };
  assert.deepEqual(on(cook, core.moveStep(cook, -1).state), ["normal", 1], "it goes on");
  assert.deepEqual(on({ ...cook, step: 1 }, { ...cook, step: 0 }), ["normal", 1], "Back to step 1 is not starting over");
  assert.deepEqual(on(cook, core.goView(cook, "setup")), ["normal", 1], "Exit");
  assert.deepEqual(on(latte, core.goView(latte, "cook")), ["normal", 1], "Resume");
  assert.deepEqual(on(cook, core.finishDrink(cook, T).state), ["kora", 0]);
  assert.deepEqual(on(latte, core.restart(latte)), ["normal", 1], "started over, it keeps the amounts the page showed");
  assert.deepEqual(on({ ...cook, step: 0 }, core.goView({ ...cook, step: 0 }, "setup")), ["normal", 1], "also when the page comes back at step 1");
  assert.deepEqual(on(latte, core.selectDrink(latte, "mocha"), true), ["kora", 1], "the next drink has it, and it is there after the one that waits");
});

test("what is chosen by hand afterwards counts more, and a code clears it", () => {
  const less = ["sweet", "kom", "x"], held = [strong, less];
  assert.deepEqual(withoutChosen(held, latte, core.setOption(latte, "strength", "halka")), [less]);
  assert.equal(withoutChosen(held, latte, core.setPeople(latte, 3)), held, "the very same list");
  // The page of another drink shows Strong already. Going back to Normal there is a choice, although it is what the latte has.
  const mocha = drinkPage(latte, "mocha", [], [strong], T);
  assert.deepEqual(withoutChosen([strong], mocha, core.setOption(mocha, "strength", "normal")), []);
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

/* ---------- What the recipe page shows is what is started ---------- */
const beans = (S) => core.plan(S, core.recipe(S)).grams;
const mochaPlace = { ...place, drink: "mocha", step: 3, people: 2 };

test("the page of a new drink has the advice in it, and starting it changes nothing", () => {
  const page = drinkPage(latte, "mocha", [], [strong], T);
  assert.deepEqual([page.drink, page.strength, page.step, page.people], ["mocha", "kora", 0, 4]);
  for (const start of [core.restart(page), core.setPeople(page, 3)]) {
    const next = release([strong], latte, start, true, "shown");
    assert.equal(next.state, start);
    assert.equal(next.held.length, 1, "it is there after the latte too");
  }
  assert.deepEqual([beans(page), beans(core.restart(page))], [2 * beans(core.selectDrink(latte, "mocha")), beans(page)], "two pots, on the page and in the steps");
  assert.deepEqual(release([strong], latte, core.restart(page), false, "shown").held, [], "nothing waits, and it is in");
});

test("a drink that is part way looks as it was started, wherever you left it", () => {
  assert.equal(drinkPage(latte, "latte", [], [strong], T), latte);
  const there = drinkPage(latte, "mocha", [mochaPlace], [strong], T + H);
  assert.deepEqual([there.drink, there.view, there.step, there.people, there.strength, "t" in there], ["mocha", "setup", 3, 2, "normal", false]);
  assert.equal(core.setupView(there).start.label, "Resume at step 4");
  assert.equal(placeIn(there), 3);
  assert.equal(drinkPage(latte, "mocha", [mochaPlace], [strong], T + 3 * H).strength, "kora", "a cold one is new");
  assert.equal(placeIn(drinkPage(latte, "mocha", [mochaPlace], [], T + 3 * H)), null);
});

test("starting over keeps the amounts of the page, and the advice waits for Finish", () => {
  for (const [from, page] of [[latte, latte], [latte, drinkPage(latte, "mocha", [mochaPlace], [strong], T)]]) {
    const top = core.restart(page), next = release([strong], from, top, false, "shown");
    assert.deepEqual([next.state.strength, next.held.length], ["normal", 1]);
    assert.equal(beans(next.state), beans(page));
    const out = core.goView(top, "setup");
    assert.equal(drinkPage(out, page.drink, [], next.held, T).strength, "normal", "left at step 1, the page still says what is started");
    assert.equal(release(next.held, top, core.finishDrink(top, T).state, false).state.strength, "kora");
  }
});

test("another pot, or three hours, takes the amounts away, so the advice goes in", () => {
  const next = release([strong], latte, core.makeAgain(latte), false, "reset");
  assert.deepEqual([next.state.strength, next.held], ["kora", []]);
});

test("amounts stay locked while something is missing", () => {
  const out = { ...latte, inv: { ...inv, milk: false } };
  assert.equal(core.setupView(out).resumeStep, null);
  assert.equal(placeIn(out), latte.step);
  assert.equal(placeIn({ ...latte, step: 0 }), null);
  assert.equal(placeIn({ ...latte, step: 60 }), null, "past the end of a recipe that got shorter");
});

test("every door that starts a new drink starts what its page shows", () => {
  const page = core.setPeople(drinkPage(latte, "mocha", [], [strong], T), 2);
  const again = core.restart(core.setPeople(core.selectDrink(latte, "mocha"), 2)), link = core.goView(core.selectDrink(latte, "mocha"), "cook");
  for (const [door, to] of [["Again on Home", again], ["a link to its steps", core.setPeople(link, 2)], ["Make it again after Finish", core.makeAgain(core.selectDrink(core.setPeople(latte, 2), "mocha"))]])
    assert.equal(beans(release([strong], latte, to, true).state), beans(page), door);
});
