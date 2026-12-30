/** How wide Young Serif is, in hundredths of its size: taken from the font, so a name can be fitted before it is drawn, the same way on every platform. */
const WIDE: Record<string, number> = {
  " ": 25, "!": 37, "&": 81, "'": 21, "\u2019": 32, "(": 45, ")": 45, "+": 60, ",": 32, "-": 51, ".": 31, "/": 50, ":": 31, "?": 54, "%": 88,
  A: 79, B: 72, C: 75, D: 79, E: 76, F: 69, G: 77, H: 90, I: 41, J: 52, K: 80, L: 70, M: 104, N: 89, O: 82, P: 70, Q: 82, R: 80, S: 72, T: 79, U: 81, V: 78, W: 121, X: 85, Y: 79, Z: 74,
  a: 62, b: 61, c: 51, d: 62, e: 52, "\u00e9": 52, f: 40, g: 52, h: 68, i: 35, j: 30, k: 63, l: 35, m: 104, n: 68, o: 57, p: 63, q: 62, r: 53, s: 54, t: 41, u: 66, v: 60, w: 93, x: 60, y: 58, z: 54,
};
/** Tabular lining figures. */
const FIGURE = 65;

/** Big type is set tighter. */
export const tracking = (points: number): number => (points >= 72 ? -0.032 : points >= 40 ? -0.02 : points >= 26 ? -0.008 : 0);

/** The width of a line at `points`, tracking included. */
export function widthOf(text: string, points: number): number {
  let sum = 0;
  for (const c of text) sum += c >= "0" && c <= "9" ? FIGURE : WIDE[c] ?? 70;
  return points * (sum / 100 + [...text].length * tracking(points));
}

/** The best way to break words into at most `lines`, so that the longest line is as short as it can be. */
function broken(text: string, lines: number): string[] {
  const words = text.split(" ");
  let best = [text], least = widthOf(text, 40);
  const cut = (from: number, left: number, done: string[]) => {
    if (left === 1 || from >= words.length) {
      const all = from < words.length ? [...done, words.slice(from).join(" ")] : done;
      const worst = Math.max(...all.map((l) => widthOf(l, 40)));
      if (worst < least - 0.01) { least = worst; best = all; }
      return;
    }
    for (let i = from + 1; i <= words.length; i++) cut(i, left - 1, [...done, words.slice(from, i).join(" ")]);
  };
  cut(0, lines, []);
  return best;
}

/** Type fitted to a width: as large as `max` on one line, and on two lines only when one would have to be smaller than `min`. */
export function fit(text: string, width: number, { max, min = max * 0.7, lines = 2 }: { max: number; min?: number; lines?: number }): { size: number; lines: string[] } {
  // A hair of air, because Android rounds every letter to a pixel.
  const room = width * 0.985;
  const at = (parts: string[]) => {
    const longest = parts.reduce((a, b) => (widthOf(a, 40) > widthOf(b, 40) ? a : b));
    let s = max;
    // Tracking changes with size, so ask twice.
    for (let i = 0; i < 3; i++) s = Math.min(max, (s * room) / widthOf(longest, s));
    return Math.floor(s * 2) / 2;
  };
  let parts = [text], s = at(parts);
  for (let n = 2; n <= lines && s < min; n++) { const next = broken(text, n), t = at(next); if (t > s) { parts = next; s = t; } }
  return { size: s, lines: parts };
}
