import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { fit, widthOf } from "../src/theme/measure.ts";

const SRC = new URL("../src/", import.meta.url);
const files = readdirSync(SRC, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => f.replaceAll("\\", "/"));

const COLOURS = ["src/theme/", "src/look/studio.ts", "src/look/ember.ts", "src/drinks/vessel.tsx"];
/** The rules of DESIGN.md that a computer can check. `free` is where the numbers live, or where the thing is a drawing. */
const RULES = [
  { name: "colours come from the palette", find: /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?!\w)|\brgba?\(/gi, free: COLOURS, use: "a key of the palette, see src/look/types.ts" },
  { name: "corners come from corner(radius.x)", find: /\bborder(?:Top|Bottom)?(?:Left|Right|Start|End)?Radius: *(?:\d|radius\.(?!sheet))/g, free: ["src/theme/"], use: "...corner(radius.x)" },
  { name: "type comes from its roles", find: /\b(?:fontSize|lineHeight): *\d/g, free: ["src/theme/tokens.ts", "src/brand/Wordmark.tsx", "src/scenes/", "src/app/(tabs)/_layout"], use: "<Txt type>" },
  { name: "gaps come from space", find: /\b(?:gap|(?:row|column)Gap|(?:padding|margin)(?:Top|Bottom|Left|Right|Horizontal|Vertical)?): *-?(?!0\b)\d/g, free: [], use: "space.x" },
  { name: "movement runs on the house curve", find: /Easing\.bezier/g, free: ["src/theme/motion.ts"], use: "out or ease() from theme/motion.ts" },
  { name: "Reduce Motion is read live", find: /\buseReducedMotion\b/g, free: ["src/lib/access.ts"], use: "useStill() from lib/access.ts" },
  { name: "no long dashes and no emoji", find: /[\u2013\u2014]|\p{Extended_Pictographic}/gu, free: [], use: "a comma, a full stop, or words" },
];

/** Still to do, outside the kit. Shorten this list, never add to it. */
const LATER = ["src/drinks/Shelf.tsx", "src/features/LiveTimer.tsx", "src/features/make/Hero.tsx", "src/scenes/Scene.tsx", "src/scenes/stage.tsx"];

/** Comments may name a colour or a number. */
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/.*$/gm, "$1");

for (const { name, find, free, use } of RULES) {
  test(name, () => {
    const found = [];
    for (const f of files) {
      const path = `src/${f}`;
      if ([...free, ...LATER].some((x) => path.startsWith(x))) continue;
      const text = readFileSync(new URL(f, SRC), "utf8");
      for (const m of (name.startsWith("no long") ? text : code(text)).matchAll(find)) found.push(`${path}:${text.slice(0, m.index).split("\n").length} ${m[0]}`);
    }
    assert.deepEqual(found, [], `Use ${use}`);
  });
}

test("nothing in src/ui is waiting", () => assert.ok(!LATER.some((x) => x.startsWith("src/ui"))));

test("every drink's name fits a small phone in at most two lines, large", async () => {
  const { RECIPES } = await import("../src/core/recipes.ts");
  for (const { name } of RECIPES) {
    for (const width of [280, 350]) {
      const { size, lines } = fit(name, width, { max: 60 });
      assert.ok(size >= 34 && lines.length <= 2, `${name} at ${width}: ${size} in ${lines.length}`);
      for (const l of lines) assert.ok(widthOf(l, size) <= width, `${l} is wider than ${width}`);
    }
  }
});

test("the timer is read from a metre away, on every phone", () => {
  assert.ok(fit("2:49", 350, { max: 112, lines: 1 }).size >= 104);
  assert.ok(fit("10:00", 280, { max: 112, lines: 1 }).size >= 90);
});
