/** What Home and the recipe page say about a drink that was made. Pure functions of src/features/make/words.ts. */
import assert from "node:assert/strict";
import test from "node:test";
import { SPECIAL_XP, normalize, recipeById, setPantry, setupView, special } from "../src/core/index.ts";
import { lastWords, todaysSpecial } from "../src/features/make/words.ts";

const NOW = new Date(2026, 5, 10, 18).getTime();
const FULL = Object.fromEntries(["beans", "ground", "instant", "milk", "sugar", "cocoa", "ice", "condensed", "cinnamon", "vanilla", "butterscotch", "cookies", "cream", "kettle", "scale", "thermo", "flask", "blender"].map((k) => [k, true]));
const save = (more) => normalize({ setupDone: true, inv: FULL, people: 2, ...more });

test("a special that was made stays the special of that day, whatever changes in the Pantry", () => {
  const before = special(save(), NOW);
  const S = save({ log: [{ d: before.r.id, n: 2, t: NOW - 3_600_000, bonus: SPECIAL_XP, rating: 0, issues: [] }] });
  let moved = 0;
  for (const off of [[], ["ice", "blender"], ["cocoa"], ["butterscotch", "cookies"], ["instant"], ["ice"], ["milk"]]) {
    const T = off.reduce((s, id) => setPantry(s, id, false), S);
    if (special(T, NOW).r.id !== before.r.id) moved++;
    const today = todaysSpecial(T, NOW);
    assert.equal(today.r.id, before.r.id, `without ${off}`);
    assert.equal(today.done, true);
  }
  assert.ok(moved > 0, "core picks another one at least once, or this tests nothing");
  assert.equal(todaysSpecial(S, NOW + 86_400_000).done, false);
});

test("a special that was not made is the one core picks", () => {
  assert.deepEqual(todaysSpecial(save(), NOW), special(save(), NOW));
});

test("two stars and nothing said is not remembered as loved", () => {
  const latte = recipeById("latte");
  const said = (rating, issues, lang = "en") => {
    const S = save({ lang, log: [{ d: "latte", n: 1, t: NOW - 3_600_000, rating, issues, ratings: [{ rating, issues }] }] });
    return lastWords(S, latte, setupView(S, latte).last);
  };
  for (const lang of ["en", "bn"]) {
    const loved = said(5, [], lang);
    assert.equal(said(4, [], lang), loved);
    for (const stars of [1, 2, 3]) assert.notEqual(said(stars, [], lang), loved);
  }
  assert.match(said(5, []), /loved/);
  assert.match(said(2, []), /Pick what was off/);
  // What was off, and what to do about it, still comes from core.
  assert.doesNotMatch(said(2, ["bitter"]), /Pick what was off|loved/);
});
