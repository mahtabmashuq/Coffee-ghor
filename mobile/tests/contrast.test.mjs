import assert from "node:assert/strict";
import test from "node:test";
import { looks } from "../src/look/looks.ts";

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => {
  const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** A colour as it is seen: a half clear one lies on `under`. */
const seen = (c, under) => {
  if (c.startsWith("#")) return rgb(c);
  const [r, g, b, a] = c.match(/[\d.]+/g).map(Number);
  return [r, g, b].map((x, i) => x * a + rgb(under)[i] * (1 - a));
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXT = [
  ...["ink", "muted", "accent"].flatMap((f) => ["bg", "surface"].map((b) => [f, b])),
  ["ink", "soft"], ["muted", "soft"], ["ink", "offFill"],
  // Both ends of a painted button, and everything between them
  ["onPrimary", "primaryTop"], ["onPrimary", "primary"], ["onPrimary", "primaryLow"], ["onChosen", "chosenTop"], ["onChosen", "chosen"],
  ["onReward", "reward"], ["onReward", "accent"], ["bg", "ink"], ["primary", "bg"], ["primary", "surface"], ["ink", "wall"], ["onCounter", "counter"],
  ...["ok", "warn", "bad"].flatMap((f) => ["bg", "surface"].map((b) => [f, b])), ["ink", "okSoft"], ["ink", "badSoft"], ["ok", "okSoft"], ["bad", "badSoft"],
];
/** Large words, and shapes that mean something. */
const SHAPE = [
  ["dim", "bg"], ["rimOff", "bg"], ["rimOff", "surface"], ["reward", "bg"], ["accent", "rimTrack"], ["accent", "offFill"], ["mugRim", "wall"], ["hob", "wall"], ["handle", "wall"],
];
/** The brightest thing a control lies on: milk foam, and the lit wall behind a glass. */
const BRIGHT = "#FBEBD0";

for (const [id, look] of Object.entries(looks)) {
  for (const [name, p] of [["", look.palette], [", more contrast", look.strong]]) {
    const holds = (pairs, least) => { for (const [f, b] of pairs) { const r = ratio(seen(p[f], p.bg), seen(p[b], p.bg)); assert.ok(r >= least, `${f} on ${b}: ${r.toFixed(2)}`); } };
    test(`${id}${name}: text pairs reach 4.5 to 1`, () => holds(TEXT, 4.5));
    test(`${id}${name}: large words and shapes reach 3 to 1`, () => holds(SHAPE, 3));
    test(`${id}${name}: the thumb of a switch that is off is seen by its colour or its edge`, () => assert.ok(Math.max(ratio(rgb(p.offKnob), rgb(p.offFill)), ratio(rgb(p.offKnob), rgb(p.rimOff))) >= 3));
    test(`${id}${name}: words on a veil read over the brightest picture`, () => {
      for (const f of ["onArt", "onArtQuiet"]) { const r = ratio(rgb(p[f]), seen(p.veil, BRIGHT)); assert.ok(r >= 4.5, `${f}: ${r.toFixed(2)}`); }
    });
  }
  test(`${id}, more contrast: text pairs reach 7 to 1 on the page`, () => {
    for (const f of ["ink", "muted", "accent"]) { const r = ratio(rgb(look.strong[f]), rgb(look.strong.bg)); assert.ok(r >= 7, `${f}: ${r.toFixed(2)}`); }
  });
  test(`${id}: the tab bar reads whatever is behind its glass`, () => {
    for (const [side, under] of [["light", "#1F0E08"], ["dark", BRIGHT]]) {
      const b = look.bar[side];
      for (const f of ["quiet", "chosen"]) { const r = ratio(rgb(b[f]), seen(b.fill, under)); assert.ok(r >= 4.5, `${side} ${f}: ${r.toFixed(2)}`); }
    }
  });
}
