import assert from "node:assert/strict";
import test from "node:test";
import { alertWords, spoken } from "../src/features/cook/words.ts";
import { afterOf, isOwn, stepOf, titleOf } from "../src/timer/names.ts";
import { EARLIER, STALE, asEarlier, isDone, isFresh, mmss, progress, reviveTimer, secondsLeft } from "../src/timer/clock.ts";

const T = 1_700_000_000_000;
const t = { drink: "latte", step: 5, total: 300, endAt: T + 300_000, alertId: "a" };
const revive = (x, now = T) => reviveTimer(typeof x === "string" ? x : JSON.stringify(x), now, ["latte"]);

test("a timer follows the clock, not ticks", () => {
  assert.equal(secondsLeft(t, T), 300);
  assert.equal(secondsLeft(t, T + 299_001), 1);
  assert.equal(secondsLeft(t, T + 999_999), 0);
  assert.equal(progress(t, T + 150_000), 0.5);
  assert.equal(progress(t, T - 5000), 0);
  assert.equal(isDone(t, T + 299_999), false);
  assert.equal(isDone(t, T + 300_000), true);
  assert.equal(mmss(65), "1:05");
});

test("a saved timer comes back after the app was closed", () => {
  assert.deepEqual(revive(t, T + 60_000), t);
  assert.deepEqual(revive(t, T + 310_000), t, "finished a moment ago: still show it");
});

test("a stale or broken saved timer is dropped", () => {
  assert.equal(revive(t, T + 300_000 + 600_001), null);
  for (const bad of [null, "", "{", "null", "[]", { ...t, drink: "tea" }, { ...t, step: -1 }, { ...t, step: 1.5 }, { ...t, total: 0 }, { ...t, total: 1e9 }, { ...t, endAt: "x" }, { ...t, endAt: T + 9e9 }])
    assert.equal(revive(bad), null, JSON.stringify(bad));
});

test("a finished timer is shown for ten minutes", () => {
  assert.equal(isFresh(null, T), false);
  assert.equal(isFresh(t, T), true);
  assert.equal(isFresh(t, t.endAt + STALE), true);
  assert.equal(isFresh(t, t.endAt + STALE + 1), false);
});

test("a locked phone names the drink first, then what to do", () => {
  assert.deepEqual(alertWords("Cappuccino", "Watch the coffee come out", "Cool the base under cold water", "en"),
    { title: "Cappuccino: time is up", body: "Check it now: Watch the coffee come out. Next: Cool the base under cold water." });
  assert.equal(alertWords("Dalgona", "Whip it", undefined, "en").body, "Check it now: Whip it.");
  assert.equal(alertWords("Dalgona", undefined, undefined, "en").body, "Check it now.");
  assert.deepEqual(alertWords("Latte", "A", "B", "bn"), { title: "Latte: shomoy shesh", body: "Ekhon dekho: A. Tarpor: B." });
});

test("times are spoken in the language of the steps", () => {
  assert.equal(spoken(252, "en"), "4 minutes 12 seconds");
  assert.equal(spoken(61, "en"), "1 minute 1 second");
  assert.equal(spoken(252, "bn"), "4 minute 12 second");
  assert.equal(spoken(0, "en"), "0 seconds");
});

test("a timer keeps its pot and its title, and a saved one is not trusted", () => {
  const title = { en: "Watch the coffee come out", bn: "Coffee ber hote dekho" };
  assert.deepEqual(revive({ ...t, round: 2, title }), { ...t, round: 2, title });
  for (const bad of [{ round: -1 }, { round: 1.5 }, { round: "2" }, { round: 99 }, { title: "x" }, { title: null }, { title: { en: "a" } }, { title: { en: 1, bn: 2 } }, { title: { en: "x".repeat(300), bn: "b" } }])
    assert.deepEqual(revive({ ...t, ...bad }), t, JSON.stringify(bad));
});

test("a timer is named after the step it was started on, whatever the recipe says now", () => {
  const steps = [{ t: "Pour (1/2)" }, { t: "Watch it", timer: 300 }, { t: "Cool it" }, { t: "Froth it", timer: 45 }];
  const now = (list, lang = "en") => ({ steps: list, lang });
  const mine = { ...t, step: 1, title: { en: "Watch it", bn: "Dekho" } }, shifted = [{ t: "New" }, ...steps];
  assert.deepEqual([titleOf(mine, now(steps)), afterOf(mine, now(steps)), stepOf(mine, now(steps))], ["Watch it", "Cool it", 1]);
  assert.deepEqual([titleOf(mine, now(shifted)), afterOf(mine, now(shifted)), stepOf(mine, now(shifted))], ["Watch it", "Cool it", 2], "it moved");
  assert.deepEqual([titleOf(mine, now([])), afterOf(mine, now([])), stepOf(mine, now([]))], ["Watch it", undefined, -1], "it is gone");
  assert.equal(titleOf(mine, now(steps, "bn")), "Dekho");
  // One from an older version has no title. A step of the same length is believed, another is not.
  assert.equal(titleOf({ ...t, step: 1 }, now(steps)), "Watch it");
  assert.equal(titleOf({ ...t, step: 3 }, now(steps)), null);
  assert.equal(titleOf({ ...t, step: 9 }, now(steps)), null);
  assert.equal(stepOf({ ...mine, step: 0, title: { en: "Pour (2/2)", bn: "x" } }, now(steps)), 0, "the second pot of the same step");
});

test("a timer belongs to its drink, its step and its pot, never to an earlier try", () => {
  const steps = [{ t: "Pour it" }, { t: "Watch it", timer: 300 }, { t: "Cool it" }];
  const at = (more = {}) => ({ drink: "latte", step: 1, round: 1, steps, lang: "en", ...more });
  const mine = { ...t, step: 1, title: { en: "Watch it", bn: "Dekho" } };
  assert.ok(isOwn(mine, at()));
  assert.ok(isOwn({ ...mine, round: 2 }, at({ round: 2 })));
  for (const other of [{ drink: "mocha" }, { step: 2 }, { round: 2 }]) assert.ok(!isOwn(mine, at(other)), JSON.stringify(other));
  // Started over: it runs on to the same second, keeps its name, and is nobody's own.
  const old = asEarlier(mine);
  assert.deepEqual(old, { ...mine, round: EARLIER });
  assert.equal(asEarlier(old), old);
  for (const round of [1, 2, 3]) assert.ok(!isOwn(old, at({ round })) && round > old.round);
  assert.deepEqual(revive(old, T + 60_000), old, "also after the app was closed");
});
