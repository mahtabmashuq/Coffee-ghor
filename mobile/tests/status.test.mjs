import assert from "node:assert/strict";
import { test } from "node:test";

import { defaults, recipeById } from "../src/core/index.ts";
import { drinkStatus, statusText } from "../src/features/make/words.ts";

const cup = (rating) => ({ rating, issues: [] });
const status = (...ratings) => {
  const S = defaults(), n = ratings.length;
  for (const k of Object.keys(S.inv)) S.inv[k] = true;
  const rating = ratings.reduce((a, b) => a + b, 0) / n;
  return drinkStatus({ ...S, log: [{ d: "cappuccino", n, t: 1, rating, issues: [], ratings: ratings.map(cup) }] }, recipeById("cappuccino"));
};

test("the shelf says what everybody thought on average, not one person's 5", () => {
  assert.deepEqual([status(5, 3).words, status(5, 3).mark], ["Made, 4 stars", "five"]);
  assert.equal(statusText(status(5, 3)), "Made, 4 stars. It got 5 stars once");
  assert.equal(statusText(status(5, 5)), "5 stars");
  assert.equal(statusText(status(4, 3)), "Made, 3.5 stars");
});
