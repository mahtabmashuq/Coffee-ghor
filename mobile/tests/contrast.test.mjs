import assert from "node:assert/strict";
import test from "node:test";
import { palettes } from "../src/theme/tokens.ts";

const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXT = [
  ...["ink", "muted", "primary"].flatMap((f) => ["bg", "surface", "soft"].map((b) => [f, b])),
  ["ink", "wall"], ["primary", "wall"], ["onPrimary", "primary"], ["onReward", "reward"], ["onCounter", "counter"],
  ...["ok", "warn", "bad"].flatMap((f) => ["bg", "surface"].map((b) => [f, b])),
];
const SHAPE = [["rimOff", "surface"], ["mugRim", "wall"], ["hob", "wall"], ["handle", "wall"], ["primary", "surface"], ["muted", "surface"]];

for (const [mode, p] of Object.entries(palettes)) {
  test(`${mode}: text pairs reach 4.5 to 1`, () => { for (const [f, b] of TEXT) assert.ok(ratio(p[f], p[b]) >= 4.5, `${f} on ${b}: ${ratio(p[f], p[b]).toFixed(2)}`); });
  test(`${mode}: meaningful shapes reach 3 to 1`, () => { for (const [f, b] of SHAPE) assert.ok(ratio(p[f], p[b]) >= 3, `${f} on ${b}: ${ratio(p[f], p[b]).toFixed(2)}`); });
}
