import assert from "node:assert/strict";
import test from "node:test";
import { alertWords, spoken } from "../src/features/cook/words.ts";
import { STALE, isDone, isFresh, mmss, progress, reviveTimer, secondsLeft } from "../src/timer/clock.ts";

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
