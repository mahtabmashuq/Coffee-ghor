/**
 * Writes src/look/art.gen.ts from the pictures in assets/art/<look>, so a picture is used by being there.
 *   node scripts/art.mjs            what is missing borrows a neighbour from the same look, and is listed
 *   node scripts/art.mjs --strict   fails while anything is missing or a look is over its weight: run it before a release
 * Names and sizes are in the look contract; art.json in each folder holds the place of the brew levels and what must stay in view.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { BADGES } from "../src/core/progress.ts";
import { INGREDIENTS, RECIPES, TOOLS } from "../src/core/recipes.ts";
import { LOOK_IDS, looks } from "../src/look/looks.ts";

const root = new URL("../", import.meta.url);
const strict = process.argv.includes("--strict");

const SCENES = ["kettle", "crank", "grind", "measure", "water", "water-cold", "basket", "sugar", "heat", "brew", "cool", "cremina", "again", "chill", "blend", "milk", "froth", "spoons", "whip", "glass", "creamtop"];
const ENDS = ["brew", "whip", "cremina", "chill", "blend", "froth"];
const LEVELS = Array.from({ length: 24 }, (_, i) => `brew-${String(i).padStart(2, "0")}`);
const drinks = RECIPES.map((r) => r.id), things = [...Object.keys(INGREDIENTS), ...Object.keys(TOOLS)];

/** kind: [names, size in points, most KB] */
const KINDS = {
  home: [drinks.map((d) => `home-${d}`), [390, 560], 170],
  recipe: [drinks.map((d) => `recipe-${d}`), [390, 440], 170],
  cup: [drinks.map((d) => `cup-${d}`), null, 25],
  finish: [["foam", "crema", "iced", "frappe", "whipped", "darkchoc", "cookies"].map((f) => `finish-${f}`), [390, 500], 170],
  scene: [SCENES.map((s) => `scene-${s}`), [390, 430], 170],
  end: [ENDS.map((s) => `scene-${s}-end`), [390, 430], 170],
  level24: [LEVELS, null, 50],
  ing: [things.map((t) => `ing-${t}`), [56, 56], 25],
  page: [["pantry", "learn"], [390, 300], 170],
  card: [["level"], [390, 300], 170],
  // An earned badge: a square photograph in Studio, a window in Ember. See src/features/learn/BadgeArt.tsx.
  badge: [BADGES.map((b) => `badge-${b.id}`), null, 28],
  // How large your pot and pitcher are: an empty table, and things cut out to stand on it. See src/features/pantry/SizeArt.tsx.
  table: [["size-table"], [390, 300], 170],
  size: [["size-pot", "size-jug", "size-cup"], [200, 240], 60],
};
const CUP = { standing: [120, 160], arch: [112, 146] };
const names = Object.values(KINDS).flatMap(([n]) => n);

/** Who may stand in, best first. Only while the art is being made. */
const NEAR = {
  black: ["moka", "italian", "americano"], milk: ["cappuccino", "latte", "flatwhite", "mocha", "doodh"],
  iced: ["icedlatte", "icedmocha", "dalgona"], frappe: ["fbutterscotch", "fdarkchoc", "fcookies"],
};
const SCENE_NEAR = {
  "water-cold": ["water", "kettle"], crank: ["grind", "basket"], grind: ["crank", "basket"], measure: ["basket"], water: ["basket", "kettle"], basket: ["measure"], sugar: ["basket"],
  heat: ["brew"], again: ["brew"], cool: ["water", "brew"], cremina: ["whip", "froth"], whip: ["froth"], froth: ["milk"], milk: ["froth"], spoons: ["measure", "basket"],
  chill: ["froth"], blend: ["froth"], glass: ["creamtop", "froth"], creamtop: ["glass", "froth"], kettle: ["water"], brew: ["heat"],
};
function neighbours(name) {
  const [kind, ...rest] = name.split("-"), id = rest.join("-");
  if (kind === "home" || kind === "recipe") {
    const family = Object.values(NEAR).find((f) => f.includes(id)) ?? [], all = [...family, ...NEAR.milk, ...drinks], other = kind === "home" ? "recipe" : "home";
    return [...all.map((d) => `${kind}-${d}`), ...all.map((d) => `${other}-${d}`)];
  }
  if (kind === "cup") return drinks.map((d) => `cup-${d}`);
  if (kind === "finish") return ["foam", "crema", "iced", "frappe", "whipped", "darkchoc", "cookies"].map((f) => `finish-${f}`);
  if (kind === "scene" && !name.endsWith("-end")) return [...(SCENE_NEAR[id] ?? []), ...SCENES].map((s) => `scene-${s}`);
  if (name === "pantry") return ["learn"];
  if (name === "learn") return ["pantry", "finish-crema", "finish-foam"];
  if (name === "level") return ["scene-brew", "home-moka", "home-cappuccino"];
  return []; // an end state, a brew level and an ingredient are left out instead: the wrong one would say something untrue
}

/** Width and height of a webp in pixels, or null for a file that is still being written. */
function webp(file) {
  const b = readFileSync(file);
  if (b.length < 40 || b.toString("latin1", 0, 4) !== "RIFF" || b.readUInt32LE(4) + 8 > b.length) return null;
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

const out = [], bad = [];
for (const look of LOOK_IDS) {
  const dir = new URL(`assets/art/${look}/`, root);
  const json = existsSync(new URL("art.json", dir)) ? JSON.parse(readFileSync(new URL("art.json", dir), "utf8")) : {};
  const have = {};
  let weight = 0;
  for (const f of existsSync(dir) ? readdirSync(dir) : []) {
    if (!f.endsWith(".webp")) continue;
    const file = new URL(f, dir), px = webp(file), name = f.slice(0, -5);
    if (!px) { console.warn(`${look}/${f} is not a whole webp file yet`); continue; }
    weight += statSync(file).size;
    // The tile is drawn by React Native, which needs to be told that it is three pixels to a point.
    if (name === "grain") { copyFileSync(file, new URL(`assets/look/${look}-grain@3x.webp`, root)); continue; }
    if (names.includes(name)) have[name] = px;
    else console.warn(`${look}/${f} is not in the contract, so nothing shows it`);
  }
  const missing = names.filter((n) => !have[n]);
  const heavy = Object.values(KINDS).flatMap(([list, , most]) => list.filter((n) => have[n] && statSync(new URL(`${n}.webp`, dir)).size > most * 1024 * 1.05).map((n) => `${n} (${Math.round(statSync(new URL(`${n}.webp`, dir)).size / 1024)} KB, most ${most})`));
  const use = {}, sizes = {};
  for (const [list, points] of Object.values(KINDS)) {
    for (const n of list) {
      const from = have[n] ? n : neighbours(n).find((x) => have[x]);
      if (!from) continue;
      use[n] = from;
      const want = points ?? (n.startsWith("cup") ? CUP[looks[look].shelf] : null);
      const [w, h] = have[from];
      if (want && Math.abs(w / h - want[0] / want[1]) > 0.004) sizes[n] = [want[0], Math.round((want[0] * h * 10) / w) / 10];
    }
  }
  // All the levels or none: a gap in the middle would make the coffee jump.
  const levels = LEVELS.every((n) => have[n]) && json.brew ? LEVELS : [];
  const focus = Object.fromEntries(Object.entries(json.focus ?? {}).filter(([n]) => names.includes(n)));
  out.push({ look, have, use, sizes, levels, brew: levels.length ? json.brew : null, focus });

  const mb = weight / 1024 / 1024;
  console.log(`${look}: ${names.length - missing.length} of ${names.length} pictures, ${mb.toFixed(1)} MB`);
  if (missing.length) { console.log(`  missing: ${missing.join(", ")}`); bad.push(`${look} is missing ${missing.length}`); }
  if (heavy.length) console.log(`  heavy: ${heavy.join(", ")}`);
  if (mb > 11) bad.push(`${look} weighs ${mb.toFixed(1)} MB, most 11`);
}

const q = JSON.stringify;
const body = out.map(({ look, have, use, sizes, levels, brew, focus }) => `const ${look} = {
${[...new Set([...Object.values(use), ...levels])].sort().map((n) => `  ${q(n)}: require(${q(`../../assets/art/${look}/${n}.webp`)}) as number,`).join("\n")}
};
const ${look}Art: LookArt = {
  pictures: {
${Object.entries(use).filter(([n]) => !n.startsWith("brew-")).map(([n, from]) => `    ${q(n)}: ${look}[${q(from)}],${have[n] ? "" : " // borrowed"}`).join("\n")}
  },
  sizes: ${q(sizes)},
  focus: ${q(focus)},
  brew: ${brew ? q(brew) : "null"},
  levels: [${levels.map((n) => `${look}[${q(n)}]`).join(", ")}],
};
`).join("\n");
const pictures = names.filter((n) => !n.startsWith("brew-"));
writeFileSync(new URL("src/look/art.gen.ts", root), `// Written by scripts/art.mjs from the files in assets/art. Do not edit it: run the script again.
import type { LookId } from "./looks";

export type ArtName =
${pictures.map((n) => `  | ${q(n)}`).join("\n")};
export type LookArt = {
  /** Missing names have neither a picture nor a neighbour to borrow from. */
  pictures: Partial<Record<ArtName, number>>;
  /** In points, for the pictures that do not have the size of their kind. */
  sizes: Partial<Record<ArtName, [w: number, h: number]>>;
  /** What must stay in view when a picture is cropped, 0 to 1 from the left and the top. */
  focus: Partial<Record<ArtName, [x: number, y: number]>>;
  /** Where the coffee is in the brew scene, in its 390 by 430 points. */
  brew: { x: number; y: number; w: number; h: number } | null;
  /** The coffee rising, from empty to full. */
  levels: number[];
};

${body}
export const art: Record<LookId, LookArt> = { ${LOOK_IDS.map((l) => `${l}: ${l}Art`).join(", ")} };
`);
// Tiles have three pixels to a point. Phones read that from the file's name; Expo's web export loses such a file, so the browser gets a copy without it.
const flat = new URL("assets/look/web/", root);
rmSync(flat, { recursive: true, force: true });
mkdirSync(flat);
const tiles = {};
for (const f of readdirSync(new URL("assets/look/", root)).sort()) {
  const [, name, type] = /^(.+)@3x\.(webp|png)$/.exec(f) ?? [];
  if (name) tiles[name] = type; // webp sorts last, so a baked one wins
}
for (const look of LOOK_IDS) if (!tiles[`${look}-grain`]) throw new Error(`${look} has no grain tile: assets/art/${look}/grain.webp`);
for (const [name, type] of Object.entries(tiles)) copyFileSync(new URL(`assets/look/${name}@3x.${type}`, root), new URL(`${name}.${type}`, flat));
for (const [file, folder] of [["tiles.gen.ts", ""], ["tiles.gen.web.ts", "web/"]]) {
  writeFileSync(new URL(`src/look/${file}`, root), `// Written by scripts/art.mjs. Pictures that repeat, three pixels to a point.
export const tiles = {
${Object.entries(tiles).map(([name, type]) => `  ${q(name)}: require("../../assets/look/${folder}${name}.${type}") as number,`).join("\n")}
};
`);
}
if (strict && bad.length) { console.error(`Not ready: ${bad.join("; ")}`); process.exit(1); }
