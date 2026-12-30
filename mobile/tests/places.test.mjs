import assert from "node:assert/strict";
import test from "node:test";

process.removeAllListeners("warning"); // package.json has no "type", so Node warns about guessing ES modules
const core = await import("../src/core/index.ts");
const { goTo, keep, resumable, revivePlaces, MOST, OLD } = await import("../src/store/placeRules.ts");

const T = 1_700_000_000_000, H = 3_600_000;
const inv = Object.fromEntries(Object.keys(core.defaults().inv).map((k) => [k, true]));
const S = (more = {}) => ({ ...core.defaults(), setupDone: true, inv, ...more });
const cap = S({ drink: "cappuccino", view: "cook", step: 6, people: 4, strength: "kora", sweet: "kom", roast: "dark", source: "ground" });
const place = { drink: "cappuccino", step: 6, people: 4, strength: "kora", sweet: "kom", roast: "dark", source: "ground", t: T };

test("picking another drink keeps the place you leave", () => {
  assert.deepEqual(keep([], cap, core.selectDrink(cap, "latte"), T), [place]);
  const setup = core.goView(cap, "setup");
  assert.deepEqual(keep([], setup, core.selectDrink(setup, "latte"), T), [place], "also from the recipe page");
});

test("nothing is kept when there is nothing to keep", () => {
  const list = [];
  for (const [from, to] of [
    [{ ...cap, step: 0 }, core.selectDrink({ ...cap, step: 0 }, "latte")],
    [cap, core.setPeople(cap, 3)],
    [cap, core.moveStep(cap, 1).state],
    [{ ...cap, view: "done" }, core.selectDrink({ ...cap, view: "done" }, "latte")],
    [{ ...cap, view: "pick", step: 0 }, S({ drink: "latte" })],
  ]) assert.equal(keep(list, from, to, T), list, "the very same list, so nothing is saved or drawn");
});

test("a drink that is going again, or finished, gives its place up", () => {
  const latte = S({ drink: "latte", view: "cook", step: 0 });
  assert.equal(keep([place], latte, core.moveStep(latte, 1).state, T).length, 1, "another drink moves on");
  const top = core.restart(core.selectDrink(latte, "cappuccino"));
  assert.equal(keep([place], latte, top, T).length, 1, "at step 1 the old place is still worth offering");
  assert.deepEqual(keep([place], top, core.moveStep(top, 1).state, T), []);
  assert.deepEqual(keep([place], cap, core.finishDrink(cap, T).state, T), []);
});

test("two pots at once: each opens where it was, for its own people", () => {
  let list = [], state = cap;
  const go = (next) => { list = keep(list, state, next, T); state = next; };
  const open = (drink, step) => go(goTo(state, list.find((p) => p.drink === drink) ?? null, drink, step));
  open("latte");
  assert.deepEqual([state.drink, state.view, state.step, list.length], ["latte", "cook", 0, 1]);
  go(core.setPeople(state, 2));
  go(core.moveStep(core.goView(state, "cook"), 1).state);
  open("cappuccino");
  assert.deepEqual([state.drink, state.view, state.step, state.people, state.strength, state.sweet, state.roast, state.source], ["cappuccino", "cook", 6, 4, "kora", "kom", "dark", "ground"]);
  assert.deepEqual(list.map((p) => [p.drink, p.step, p.people]), [["latte", 1, 2]]);
  open("latte", 5);
  assert.deepEqual([state.drink, state.step, state.people], ["latte", 5, 2], "a timer can ask for its own step");
  assert.deepEqual(list.map((p) => p.drink), ["cappuccino"]);
});

test("it opens the same drink without losing the step, and stays inside a recipe that became shorter", () => {
  assert.equal(goTo(core.goView(cap, "setup"), null, "cappuccino").step, 6);
  assert.equal(goTo(cap, null, "cappuccino", 3).step, 3);
  const last = core.buildSteps(S(), core.recipeById("dalgona")).length - 1;
  assert.equal(goTo(cap, { ...place, drink: "dalgona", step: 60 }, "dalgona").step, last);
});

test("at most three, the newest first, none older than three hours", () => {
  let list = [];
  for (const [i, drink] of ["moka", "latte", "mocha", "doodh"].entries()) list = keep(list, { ...cap, drink }, S({ drink: "flatwhite" }), T + i);
  assert.deepEqual(list.map((p) => p.drink), ["doodh", "mocha", "latte"]);
  assert.equal(list.length, MOST);
  assert.deepEqual(keep([{ ...place, drink: "moka", t: T - OLD }], cap, core.selectDrink(cap, "latte"), T), [place]);
});

test("a code from another phone clears them", () => {
  const next = core.importCode(S(), core.exportCode(cap), T).state;
  assert.deepEqual(keep([place], S(), next, T), []);
});

test("a place is offered only while the drink can be made", () => {
  assert.deepEqual(resumable(S(), place, T + H), { step: 7, of: core.setupView({ ...S(), ...place }).stepCount });
  assert.equal(resumable(S({ inv: { ...inv, milk: false } }), place, T + H), null);
  assert.equal(resumable(S(), place, T + OLD), null);
});

test("saved places are not trusted", () => {
  const back = (x, now = T + H) => revivePlaces(typeof x === "string" ? x : JSON.stringify(x), now);
  assert.deepEqual(back([place]), [place]);
  assert.deepEqual(back([place], T + OLD), []);
  assert.deepEqual(back([place, place]), [place], "one per drink");
  for (const bad of [null, "", "{", "null", "{}", [null], [7], [{}], [{ ...place, drink: "tea" }], [{ ...place, step: 0 }], [{ ...place, t: "x" }], [{ ...place, t: T + 9 * H }]])
    assert.deepEqual(back(bad), [], JSON.stringify(bad));
  assert.deepEqual(back([{ ...place, people: 900, strength: "x" }])[0], { ...place, people: 20, strength: "normal" });
});
