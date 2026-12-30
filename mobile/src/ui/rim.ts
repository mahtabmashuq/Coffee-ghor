/** The iPhone's continuous corner for a radius of 1, from one straight side to the other, as [along the first side, along the second]. */
const SMOOTH = [
  [1.52866, 0], [1.08849, 0], [0.86841, 0], [0.63149, 0.07491], [0.37282, 0.16906], [0.16906, 0.37282], [0.07491, 0.63149], [0, 0.86841], [0, 1.08849], [0, 1.52866],
] as const;
/** How long that corner is. A round one is a quarter circle. */
const SMOOTH_LENGTH = 2.62074;

/** A continuous corner needs this much of the short side for each point of radius, or its two ends would meet. */
export const ROOM = 3.06;

/** The middle line of a rim `rim` wide on a box of w by h with outer corners of `outer`: from the top left, clockwise. Its length is worked out, not measured. */
export function rimPath(w: number, h: number, outer: number, rim: number, smooth: boolean): { d: string; length: number } {
  const i = rim / 2, r = outer - i, x = w - i, y = h - i;
  if (!smooth) {
    const d = `M${i + r} ${i}H${x - r}A${r} ${r} 0 0 1 ${x} ${i + r}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H${i + r}A${r} ${r} 0 0 1 ${i} ${y - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
    return { d, length: 2 * (x - i - 2 * r) + 2 * (y - i - 2 * r) + 2 * Math.PI * r };
  }
  const corner = (at: (a: number, b: number) => [number, number]) => {
    const [first, ...rest] = SMOOTH.map(([a, b]) => at(a * r, b * r).join(" "));
    return `L${first}C${rest.join(" ")}`;
  };
  const reach = SMOOTH[0][0] * r;
  const d = `M${i + reach} ${i}${corner((a, b) => [x - a, i + b])}${corner((a, b) => [x - b, y - a])}${corner((a, b) => [i + a, y - b])}${corner((a, b) => [i + b, i + a])}Z`;
  return { d, length: 2 * (x - i - 2 * reach) + 2 * (y - i - 2 * reach) + 4 * SMOOTH_LENGTH * r };
}
