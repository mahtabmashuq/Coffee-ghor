import assert from "node:assert/strict";
import test from "node:test";

process.removeAllListeners("warning"); // package.json has no "type", so Node warns about guessing ES modules
const { afterMove, reviveRounds, roundOf, withRound } = await import("../src/store/roundRules.ts");

const T = 1_700_000_000_000, H = 3_600_000;
const r = { drink: "cappuccino", people: 5, round: 2, t: T }, latte = { ...r, drink: "latte", people: 6, round: 3 };
const at = (view, step, more = {}) => ({ drink: "cappuccino", people: 5, view, step, ...more });

test("the count belongs to one drink for one number of people, for three hours", () => {
  assert.equal(roundOf([], "cappuccino", 5, T), 1);
  assert.equal(roundOf([r], "cappuccino", 5, T + H), 2);
  assert.equal(roundOf([r], "cappuccino", 4, T + H), 1);
  assert.equal(roundOf([r], "latte", 5, T + H), 1);
  assert.equal(roundOf([r], "cappuccino", 5, T + 3 * H), 1);
});

test("two drinks each keep their own", () => {
  const both = withRound(withRound([], r), latte);
  assert.deepEqual([roundOf(both, "cappuccino", 5, T), roundOf(both, "latte", 6, T)], [2, 3]);
  assert.deepEqual(withRound(both, { ...latte, round: 1 }), [r], "back to the first pot of one");
  assert.deepEqual(withRound(both, { ...latte, t: T + 4 * H }), [{ ...latte, t: T + 4 * H }], "an old one goes");
  assert.equal(withRound(both, { ...latte, round: 0 }), both, "a pot of an earlier try moves nothing");
  let many = [];
  for (const drink of ["moka", "latte", "mocha", "doodh", "americano", "flatwhite"]) many = withRound(many, { ...r, drink });
  assert.deepEqual(many.map((x) => x.drink), ["flatwhite", "americano", "doodh", "mocha"], "one for each drink that can be part way");
});

test("it ends at Finish and when the drink is started from the top", () => {
  const list = [r, latte], ends = (from, to) => afterMove(list, from, to);
  assert.deepEqual(ends(at("cook", 11), at("done", 11)), [latte]);
  assert.deepEqual(ends(at("setup", 0), at("cook", 0)), [latte]);
  assert.equal(ends(at("setup", 6), at("cook", 6)), list, "Resume");
  assert.equal(ends(at("cook", 1), at("cook", 0)), list, "Back to step 1");
  assert.equal(ends(at("cook", 8), at("cook", 3)), list, "the jump back to the pour");
  assert.equal(ends(at("cook", 8), at("cook", 0, { drink: "latte" })), list, "another drink");
  assert.equal(ends(at("setup", 0), at("cook", 0, { drink: "moka" })), list, "a drink without a count");
});

test("a saved count is not trusted", () => {
  const back = (x) => reviveRounds(typeof x === "string" ? x : JSON.stringify(x), T + H);
  assert.deepEqual(back([r, latte]), [r, latte]);
  assert.deepEqual(back(r), [r], "as an older version saved it");
  assert.deepEqual(back([r, r]), [r], "one per drink");
  for (const bad of [null, "", "{", "null", "[]", [null], [7], { ...r, round: 1 }, { ...r, round: 99 }, { ...r, round: 1.5 }, { ...r, people: "5" }, { ...r, t: T - 9 * H }, { ...r, t: T + 9 * H }])
    assert.deepEqual(back(bad), [], JSON.stringify(bad));
});
