import assert from "node:assert/strict";
import { test } from "node:test";

import { buildSteps, defaults, plan, recipeById } from "../src/core/index.ts";
import { pictureHeight, slideOf, twoPanes } from "../src/features/cook/layout.ts";
import { nextPot, nextStop, titleIn } from "../src/features/cook/route.ts";

const kitchen = (drink, more) => ({ ...defaults(), setupDone: true, drink, ...more });
/** Next, and "Start brew n" where it is offered, from the first step to the last. */
function walk(S, id) {
  const recipe = recipeById(id), steps = buildSteps(S, recipe), { brews } = plan(S, recipe);
  let at = { index: 0, round: 1 };
  const seen = [];
  for (let i = 0; i < 200; i++) {
    seen.push({ ...at, a: steps[at.index].a, t: titleIn(steps[at.index], { round: at.round, brews }, S.lang) });
    const to = steps[at.index].a === "again" && at.round < brews ? nextPot(steps, at) : nextStop(steps, at.index, 1, { round: at.round, brews });
    if (!to) return { seen, steps, brews };
    at = to;
  }
  throw new Error("never ends");
}

test("five people on a 3 cup pot brew every pot, each with its own number", () => {
  const { seen, steps, brews } = walk(kitchen("cappuccino", { people: 5, mokaSize: 3, mokaWater: 150, mokaCoffee: 15 }), "cappuccino");
  assert.ok(brews > 1);
  assert.equal(seen.filter((s) => s.a === "brew").length, brews);
  assert.deepEqual(seen.filter((s) => s.a === "water").map((s) => s.t.match(/\((\d+\/\d+)\)$/)[1]), Array.from({ length: brews }, (_, i) => `${i + 1}/${brews}`));
  assert.equal(seen.filter((s) => s.a === "again").length, brews - 1);
  assert.equal(seen.filter((s) => s.a === "again").at(-1).t, "Brew 1 more time");
  assert.equal(seen.at(-1).index, steps.length - 1);
});

test("the cremina belongs to the first pot", () => {
  const { seen, brews } = walk(kitchen("italian", { people: 6, mokaSize: 3, mokaWater: 150, mokaCoffee: 15 }), "italian");
  assert.ok(brews > 1);
  for (const a of ["sugar", "cremina"]) assert.deepEqual(seen.filter((s) => s.a === a).map((s) => s.round), [1]);
});

test("Back goes from the second pot to the end of the first, and stops at the start", () => {
  const S = kitchen("cappuccino", { people: 5, mokaSize: 3, mokaWater: 150, mokaCoffee: 15 }), steps = buildSteps(S, recipeById("cappuccino"));
  const at = (a) => steps.findIndex((s) => s.a === a);
  assert.deepEqual(nextStop(steps, at("water"), -1, { round: 2, brews: 3 }), { index: at("again"), round: 1 });
  assert.deepEqual(nextStop(steps, at("again") + 1, -1, { round: 3, brews: 3 }), { index: at("cool"), round: 3 });
  assert.equal(nextStop(steps, 0, -1, { round: 1, brews: 3 }), null);
});

test("one pot is a plain list", () => {
  const { seen, steps } = walk(kitchen("fcookies"), "fcookies");
  assert.deepEqual(seen.map((s) => s.index), steps.map((_, i) => i));
});

test("the words come before the picture", () => {
  const phone = { width: 390, height: 844, head: 107, scale: 1 };
  assert.equal(pictureHeight({ ...phone, rest: 300 }), Math.round(844 * 0.475));
  assert.equal(pictureHeight({ ...phone, rest: 500 }), 344);
  assert.equal(pictureHeight({ ...phone, rest: 900 }), 107 + 96);
  assert.equal(slideOf(430, 400, 240, 100), 0);
  assert.equal(slideOf(430, 200, 240, 100), 90);
  assert.ok(twoPanes(1180, 820) && twoPanes(844, 390) && !twoPanes(820, 1180) && !twoPanes(390, 844));
});
