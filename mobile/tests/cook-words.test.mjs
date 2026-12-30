import assert from "node:assert/strict";
import { test } from "node:test";

import { RECIPES, buildSteps, defaults, plainText } from "../src/core/index.ts";
import { keyPart, keySentence } from "../src/features/cook/key.ts";
import { leastPicture, pictureHeight, roomy } from "../src/features/cook/layout.ts";
import { timerWords } from "../src/features/cook/words.ts";

test("the line about taking the pot off is the whole sentence from core, with when and what", () => {
  let seen = 0;
  for (const recipe of RECIPES) {
    for (const lang of ["en", "bn"]) {
      for (const sweet of ["none", "medium"]) {
        for (const people of [2, 12]) {
          const S = { ...defaults(), setupDone: true, drink: recipe.id, lang, sweet, people };
          const step = buildSteps(S, recipe).find((s) => s.a === "brew");
          if (!step) continue;
          seen++;
          const parts = keySentence(step.d), said = parts.map((s) => s.text).join("");
          assert.ok(plainText(step.d).includes(said), `not word for word: ${said}`);
          assert.match(said, lang === "en" ? /^As soon as it turns pale.* gurgling, take it off the heat right away\.$/ : /^(Jokhon r|R)ong .*gurgle .*SHATHE SHATHE namao\.$/);
          assert.equal(parts[keyPart(parts)].text, lang === "en" ? "take it off the heat right away" : "SHATHE SHATHE namao");
        }
      }
    }
  }
  assert.ok(seen > 40);
  assert.deepEqual(keySentence("Nothing bold here. At all."), []);
});

test("a brew step that does not fit takes the picture's room", () => {
  const room = { width: 390, height: 844, head: 107, rest: 900, scale: 1.3 };
  assert.equal(pictureHeight(room), leastPicture(room));
  assert.ok(pictureHeight({ ...room, tight: true }) < pictureHeight(room));
  assert.ok(roomy(820, 1180, 1) && !roomy(1180, 820, 1) && !roomy(390, 844, 1) && !roomy(820, 1180, 1.5));
});

test("the buttons about the pot say what they do", () => {
  const w = timerWords("en");
  assert.match(w.off, /^I /);
  assert.match(w.offSays, /Stops that timer$/);
  assert.equal(w.timePot(5), "Start the 5 minute pot timer");
});
