import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { rimPath } from "../src/ui/rim.ts";

const SRC = new URL("../src/", import.meta.url);
const files = readdirSync(SRC, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => f.replaceAll("\\", "/"));

const COLOURS = ["src/theme/", "src/drinks/vessel.tsx"];
/** The rules of DESIGN.md that a computer can check. `free` is where the numbers live, or where the thing is a drawing. */
const RULES = [
  { name: "colours come from the palette", find: /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?!\w)|\brgba?\(/gi, free: COLOURS, use: "a key in theme/tokens.ts, or theme/lights.ts for light" },
  { name: "corners come from corner(radius.x)", find: /\bborder(?:Top|Bottom)?(?:Left|Right|Start|End)?Radius: *(?:\d|radius\.(?!sheet))/g, free: ["src/theme/"], use: "...corner(radius.x)" },
  { name: "type comes from its roles", find: /\b(?:fontSize|lineHeight): *\d/g, free: ["src/theme/tokens.ts", "src/brand/Wordmark.tsx", "src/scenes/"], use: "<Txt type>" },
  { name: "gaps come from space", find: /\b(?:gap|(?:row|column)Gap|(?:padding|margin)(?:Top|Bottom|Left|Right|Horizontal|Vertical)?): *-?(?!0\b)\d/g, free: [], use: "space.x" },
  { name: "movement runs on the house curve", find: /Easing\.bezier/g, free: ["src/theme/motion.ts"], use: "out or ease() from theme/motion.ts" },
  { name: "Reduce Motion is read live", find: /\buseReducedMotion\b/g, free: ["src/lib/access.ts"], use: "useStill() from lib/access.ts" },
  { name: "no long dashes and no emoji", find: /[\u2013\u2014]|\p{Extended_Pictographic}/gu, free: [], use: "a comma, a full stop, or words" },
];

/** Still to do, outside the kit. Shorten this list, never add to it. */
const LATER = ["src/app/(tabs)/_layout", "src/drinks/Shelf.tsx", "src/features/LiveTimer.tsx", "src/features/make/Hero.tsx", "src/scenes/Scene.tsx", "src/scenes/stage.tsx"];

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

/** Walks a path made of M, L, H, V, C, A (quarter circles) and Z, and adds up its length. */
function walk(d) {
  let [x, y, x0, y0, sum] = [0, 0, 0, 0, 0];
  const to = (a, b) => { sum += Math.hypot(a - x, b - y); [x, y] = [a, b]; };
  for (const [, c, rest] of d.matchAll(/([MLHVCAZ])([^MLHVCAZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    if (c === "M") [x, y, x0, y0] = [n[0], n[1], n[0], n[1]];
    else if (c === "L") to(n[0], n[1]);
    else if (c === "H") to(n[0], y);
    else if (c === "V") to(x, n[0]);
    else if (c === "Z") to(x0, y0);
    else if (c === "A") { sum += (Math.PI / 2) * n[0]; [x, y] = [n[5], n[6]]; }
    else for (let k = 0; k < n.length; k += 6) {
      const [a, b, p, q, r, s] = n.slice(k, k + 6), [sx, sy] = [x, y];
      for (let i = 1; i <= 400; i++) {
        const t = i / 400, u = 1 - t, at = (g, h, j, l) => u ** 3 * g + 3 * u * u * t * h + 3 * u * t * t * j + t ** 3 * l;
        to(at(sx, a, p, r), at(sy, b, q, s));
      }
    }
  }
  return sum;
}

test("the rim is as long as it says, or a full timer would leave a gap", () => {
  for (const smooth of [true, false]) {
    for (const [w, h, r] of [[358, 88, 28], [288, 150, 28], [640, 300, 18]]) {
      const { d, length } = rimPath(w, h, r, 6, smooth);
      assert.ok(Math.abs(walk(d) - length) < 0.05, `${smooth ? "smooth" : "round"} ${w} by ${h}: ${walk(d).toFixed(3)} and ${length.toFixed(3)}`);
    }
  }
});
