import assert from "node:assert/strict";
import test from "node:test";
import { palettes, strongPalettes } from "../src/theme/tokens.ts";

const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXT = [
  ...["ink", "muted", "primary"].flatMap((f) => ["bg", "surface", "soft"].map((b) => [f, b])),
  ["ink", "wall"], ["primary", "wall"], ["onPrimary", "primary"], ["onReward", "reward"], ["onCounter", "counter"],
  ...["ok", "warn", "bad"].flatMap((f) => ["bg", "surface"].map((b) => [f, b])),
  // The chosen option, a quiz answer, the toast
  ["onChosen", "chosen"], ["muted", "chosen"], ["ink", "okSoft"], ["ink", "badSoft"], ["ok", "okSoft"], ["bad", "badSoft"], ["bg", "ink"],
];
const SHAPE = [
  ["rimOff", "surface"], ["mugRim", "wall"], ["hob", "wall"], ["handle", "wall"], ["primary", "surface"], ["muted", "surface"],
  ["primary", "chosen"], ["primary", "soft"], ["primary", "rimTrack"],
];
/** The wall where the light falls on it. */
const LIT = { light: "#F6E7D4", dark: "#604633" };

const holds = (p, pairs, least) => { for (const [f, b] of pairs) assert.ok(ratio(p[f], p[b]) >= least, `${f} on ${b}: ${ratio(p[f], p[b]).toFixed(2)}`); };

for (const [name, set] of [["", palettes], [", more contrast", strongPalettes]]) {
  for (const [mode, p] of Object.entries(set)) {
    test(`${mode}${name}: text pairs reach 4.5 to 1`, () => holds(p, TEXT, 4.5));
    test(`${mode}${name}: meaningful shapes reach 3 to 1`, () => holds(p, SHAPE, 3));
  }
}

for (const [mode, p] of Object.entries(palettes)) {
  test(`${mode}: gold stands apart from the brown it sits next to`, () => holds(p, [["reward", "mugRim"]], 2));
  test(`${mode}: ink reads on the wall where the light falls`, () => {
    const lit = { ...p, lit: LIT[mode] };
    holds(lit, [["ink", "lit"]], 4.5);
    holds(lit, [["primary", "lit"], ["handle", "lit"]], 3);
  });
  test(`${mode}: a rim reads as not made, made or five stars`, () => holds({ ...p, lit: LIT[mode] }, [["mugRimNew", "mugRim"], ["mugRimNew", "lit"]], 1.5));
}
