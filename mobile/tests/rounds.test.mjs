import assert from "node:assert/strict";
import test from "node:test";
import { reviveRound, roundEnds, roundOf } from "../src/store/roundRules.ts";

const T = 1_700_000_000_000, H = 3_600_000;
const r = { drink: "cappuccino", people: 5, round: 2, t: T };
const at = (view, step, more = {}) => ({ drink: "cappuccino", people: 5, view, step, ...more });

test("the count belongs to one drink for one number of people, for three hours", () => {
  assert.equal(roundOf(null, "cappuccino", 5, T), 1);
  assert.equal(roundOf(r, "cappuccino", 5, T + H), 2);
  assert.equal(roundOf(r, "cappuccino", 4, T + H), 1);
  assert.equal(roundOf(r, "latte", 5, T + H), 1);
  assert.equal(roundOf(r, "cappuccino", 5, T + 3 * H), 1);
});

test("it ends at Finish and when the drink is started from the top", () => {
  assert.equal(roundEnds(r, at("cook", 11), at("done", 11)), true);
  assert.equal(roundEnds(r, at("setup", 0), at("cook", 0)), true);
  assert.equal(roundEnds(r, at("setup", 6), at("cook", 6)), false, "Resume");
  assert.equal(roundEnds(r, at("cook", 1), at("cook", 0)), false, "Back to step 1");
  assert.equal(roundEnds(r, at("cook", 8), at("cook", 3)), false, "the jump back to the pour");
  assert.equal(roundEnds(r, at("cook", 8), at("cook", 0, { drink: "latte" })), false, "another drink");
  assert.equal(roundEnds(null, at("setup", 0), at("cook", 0)), false);
});

test("a saved count is not trusted", () => {
  assert.deepEqual(reviveRound(JSON.stringify(r), T + H), r);
  for (const bad of [null, "", "{", "null", "[]", { ...r, round: 1 }, { ...r, round: 99 }, { ...r, round: 1.5 }, { ...r, people: "5" }, { ...r, t: T - 9 * H }, { ...r, t: T + 9 * H }])
    assert.equal(reviveRound(typeof bad === "string" ? bad : JSON.stringify(bad), T + H), null, JSON.stringify(bad));
});
