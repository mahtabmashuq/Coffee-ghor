import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

/** A hook after ||, && or ? is skipped on some draws, and React then takes the whole app off the screen. TypeScript does not see it. */
test("no hook stands behind a condition on its line", () => {
  const root = new URL("../src/", import.meta.url), bad = [];
  for (const f of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(f)) continue;
    readFileSync(new URL(f, root), "utf8").split("\n").forEach((line, i) => {
      const code = line.replace(/\/\/.*$/, "");
      if (/^\s*(const|let|return|if)\b.*(\|\||&&|\?\?|[^?]\?[^.?:])\s*!*use[A-Z]\w*\(/.test(code)) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});

/** A phone leaves the padding of the parent out of a percentage, a browser counts it. So the same line stands in two places, and ours once hid behind a button. */
test("nothing is placed from the top or the bottom by a percentage", () => {
  const root = new URL("../src/", import.meta.url), bad = [];
  for (const f of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(f) || /\.web\.tsx?$/.test(f)) continue;
    readFileSync(new URL(f, root), "utf8").split("\n").forEach((line, i) => { if (/\b(top|bottom): "-?[\d.]+%"/.test(line)) bad.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(bad, []);
});

/** An iPhone mixes the colours of a gradient without weighing them by how clear they are: dark to clear cream is a cream haze half way. */
test("a gradient that fades away fades to its own colour", () => {
  const root = new URL("../src/", import.meta.url), bad = [];
  for (const f of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(f)) continue;
    readFileSync(new URL(f, root), "utf8").split("\n").forEach((line, i) => {
      for (const [, body] of line.matchAll(/linear-gradient\((.*?)\)` ?[},;]/g)) {
        const ends = [...body.matchAll(/\$\{clear\(([\w.]+)\)\}/g)].map((m) => m[1]);
        const rest = body.replace(/\$\{clear\([\w.]+\)\}/g, "");
        for (const c of ends) if (!rest.includes(`\${${c}}`) && !rest.includes(`clear(${c},`)) bad.push(`${f}:${i + 1} ${c}`);
      }
    });
  }
  assert.deepEqual(bad, []);
});
