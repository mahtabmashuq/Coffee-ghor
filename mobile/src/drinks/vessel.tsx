/**
 * The 14 drinks as flat enamel mugs and tall glasses, cut away so the real layers show.
 * Origin is the middle of the foot, up is negative. One drink unit is about a third of a millimetre: only the
 * sizes next to each other matter, so a cappuccino is wider than an espresso on every screen.
 */
import { Circle, G, Path, Rect } from "react-native-svg";

import type { DrinkId, Recipe } from "@/core/index.ts";
import { palettes, type Palette } from "@/theme";

/** "new": not made yet. "made": made at least once. "five": someone gave it five stars. */
export type RimState = "new" | "made" | "five";
export const rimColor = (c: Palette, rim: RimState): string => ({ new: c.mugRimNew, made: c.mugRim, five: c.reward })[rim];

const L = palettes.light;
/** Real drink colours, the same by day and night. These few are mixes the tokens do not have. */
export const brew = {
  coffee: L.coffee, crema: L.crema, coffeeMilk: L.coffeeMilk, milk: L.milk, foam: L.foam, choc: L.choc,
  /** Dry coffee, ground or in beans: a little lighter than the drink. Its shaded side is `coffee`. */
  grounds: "#80502F",
  /** Coffee whipped with sugar: the cremina and the dalgona cream. */
  whipped: "#D9A55B",
  /** Butterscotch sauce. */
  toffee: "#B5701F",
  /** Coffee let down with hot water. */
  long: "#54301C",
  darkFrappe: "#8A5A42", paleFrappe: "#D2B190",
  /** Bubbles and shade in milk foam. */
  foamShade: "#DCC6A3",
} as const;

export type Layer = { color: string; ml: number };
type Look = { kind: "mug" | "glass"; w: number; h: number };
const LOOKS: Record<DrinkId, Look> = {
  moka: { kind: "mug", w: 48, h: 42 }, italian: { kind: "mug", w: 50, h: 50 }, americano: { kind: "mug", w: 62, h: 78 },
  cappuccino: { kind: "mug", w: 74, h: 68 }, latte: { kind: "mug", w: 62, h: 90 }, flatwhite: { kind: "mug", w: 66, h: 62 },
  mocha: { kind: "mug", w: 64, h: 80 }, doodh: { kind: "mug", w: 66, h: 70 },
  icedlatte: { kind: "glass", w: 52, h: 90 }, icedmocha: { kind: "glass", w: 52, h: 90 }, dalgona: { kind: "glass", w: 56, h: 82 },
  fbutterscotch: { kind: "glass", w: 56, h: 88 }, fdarkchoc: { kind: "glass", w: 56, h: 88 }, fcookies: { kind: "glass", w: 56, h: 88 },
};

/** What is in the drink, from the bottom up, in the recipe's own millilitres. */
export function layersOf(r: Recipe): Layer[] {
  if (r.instant) return [{ color: brew.milk, ml: r.milk }, { color: brew.whipped, ml: 60 }];
  if (r.frappe) return [{ color: ({ butterscotch: brew.coffeeMilk, darkchoc: brew.darkFrappe, cookies: brew.paleFrappe })[r.frappe], ml: r.coffee + r.milk }];
  const foam = r.milk * (r.froth === "thick" ? 0.4 : r.froth === "light" ? 0.15 : 0), milk = r.milk - foam;
  const out: Layer[] = [];
  if (r.cocoa) out.push({ color: brew.choc, ml: r.cocoa * 15 });
  // Café au lait is stirred together. The others are poured one after the other.
  if (r.milkMode === "boil") out.push({ color: brew.coffeeMilk, ml: r.coffee + milk });
  else {
    const head = r.italian ? 14 : r.milk ? 0 : 7;
    if (r.coffee) out.push({ color: r.water ? brew.long : brew.coffee, ml: r.coffee + r.water - (r.italian ? 0 : head) });
    if (head) out.push({ color: r.italian ? brew.whipped : brew.crema, ml: head });
    if (milk) out.push({ color: r.milkMode === "cold" ? brew.milk : brew.coffeeMilk, ml: milk });
  }
  if (foam) out.push({ color: brew.foam, ml: foam });
  return out;
}

export type Drink = Look & {
  recipe: Recipe;
  /** Layers as [colour, bottom, top], heights above the foot. */
  bands: { color: string; from: number; to: number }[];
  /** Inside half width at a height. */
  inner: (y: number) => number;
  floor: number; surface: number;
  /** Moves the mug left so that mug and handle together sit in the middle. */
  dx: number;
};
export function drinkOf(r: Recipe): Drink {
  const look = LOOKS[r.id], { kind, w, h } = look, mug = kind === "mug";
  const wall = mug ? w * 0.115 : 4, floor = h * (mug ? 0.1 : 0.05), surface = h * (r.frappe ? 0.96 : 0.86);
  const k = w / 2, b = k * 0.8, inner = (y: number) => b + (k - b) * (y / h) - wall;
  const layers = layersOf(r), total = layers.reduce((a, l) => a + l.ml, 0);
  let y = floor;
  const bands = layers.map((l) => { const from = y; y += ((surface - floor) * l.ml) / total; return { color: l.color, from, to: y }; });
  return { ...look, recipe: r, bands, inner, floor, surface, dx: mug ? -w * 0.15 : 0 };
}

/** A slice of what is inside, between two heights. */
export const slice = (inner: (y: number) => number, from: number, to: number): string =>
  `M${-inner(to)} ${-to}H${inner(to)}L${inner(from)} ${-from}H${-inner(from)}z`;

/** Empty mug or glass, behind the drink. */
export function VesselBack({ d, c, solid = false }: { d: Drink; c: Palette; /** Not cut away: an empty mug waiting. */ solid?: boolean }) {
  const { w, h, inner, floor } = d, k = w / 2, b = k * 0.8;
  if (d.kind === "glass") return <Path d={`M${-k} ${-h}H${k}L${b} 0H${-b}z`} fill={c.glass} />;
  const hd = `M${k * 0.86} ${-h * 0.76}h${w * 0.2}q${w * 0.1} 0 ${w * 0.08} ${h * 0.1}l${-w * 0.05} ${h * 0.26}q${-w * 0.02} ${h * 0.1} ${-w * 0.12} ${h * 0.1}h${-w * 0.14}`;
  return (
    <>
      <Path d={hd} fill="none" stroke={c.enamelShade} strokeWidth={w * 0.125} strokeLinejoin="round" />
      <Path d={hd} fill="none" stroke={c.enamel} strokeWidth={w * 0.065} strokeLinejoin="round" />
      <Path d={`M${-k} ${-h}H${k}L${b} 0H${-b}z`} fill={c.enamel} />
      <Path d={`M${k * 0.62} ${-h}H${k}L${b} 0H${b * 0.62}z`} fill={c.enamelShade} />
      {!solid && <Path d={slice(inner, floor, h)} fill={INSIDE} />}
    </>
  );
}
/** The far wall of a cut away mug: enamel in shadow. */
export const INSIDE = "#D3DDEC";

/** The drink itself, up to `fill` (0 to 1) of its height. */
export function Liquid({ d, fill = 1 }: { d: Drink; fill?: number }) {
  const level = d.floor + (d.surface - d.floor) * Math.min(1, Math.max(0, fill));
  const sauce = !!d.recipe.cocoa && !d.recipe.frappe && fill >= 1;
  return (
    <>
      {d.bands.map((b, i) => b.from < level && <Path key={i} d={slice(d.inner, Math.max(0, b.from - (i ? 0.4 : 0)), Math.min(b.to, level))} fill={b.color} />)}
      {sauce && <Path d={drips(d)} fill={brew.choc} />}
      {d.recipe.frappe === "cookies" && fill === 1 && [[-12, 18], [7, 30], [-4, 44], [13, 56], [-14, 64], [2, 72], [10, 12]].map(([x, y]) => <Rect key={y} x={x} y={-y} width={5} height={3.6} fill={brew.choc} />)}
    </>
  );
}

/** Chocolate sauce run down the inside, so a mocha is never mistaken for a latte. */
function drips({ inner, surface, kind }: Drink): string {
  const y = -surface - 1, k = inner(surface);
  return ([[-k * 0.8, 26], [-k * 0.18, 15], [k * 0.4, 34]] as const).map(([x, len]) => { const h = kind === "glass" ? len * 1.7 : len; return `M${x + 1} ${y}H${x + 5}V${y + h * 0.4}Q${x + 6.5} ${y + h} ${x + 3} ${y + h}T${x + 1} ${y + h * 0.4}z`; }).join("");
}

/** One ice cube, centred on 0 0, with its one shaded side. */
export function Ice({ x, y, turn = 0, k = 1, c }: { x: number; y: number; turn?: number; k?: number; c: Palette }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
      <Rect x={-7} y={-7} width={14} height={14} rx={2.4} fill={c.water} />
      <Path d="M-4.600 -7H3.400L1.400 4.400H-7V-4.600A2.400 2.400 0 0 1 -4.600 -7z" fill={ICE} />
    </G>
  );
}
const ICE = L.ice;

/** Ice and straw: they stand in the drink and come out of the top. */
export function Extras({ d, c }: { d: Drink; c: Palette }) {
  if (d.kind !== "glass") return null;
  const s = -d.surface;
  return (
    <>
      <Path d={`M7 ${d.recipe.frappe || d.recipe.instant ? s - 8 : s + 14}L17 ${-d.h - 27}`} stroke={c.handle} strokeWidth={5.6} strokeLinecap="butt" />
      {!d.recipe.frappe && !d.recipe.instant && <><Ice x={-10} y={s + 3} turn={-14} c={c} /><Ice x={6} y={s + 10} turn={18} c={c} /><Ice x={-7} y={s + 21} turn={32} c={c} /></>}
      {d.recipe.instant && <><Ice x={-8} y={s + 32} turn={-14} c={c} /><Ice x={8} y={s + 44} turn={20} c={c} /></>}
    </>
  );
}

/** The spooned or whipped top that stands above the rim. */
export function Top({ d, c }: { d: Drink; c: Palette }) {
  const k = d.w / 2 - 3, y = -d.h + 1;
  if (d.recipe.instant) return <><Path d={whip(k, y, 19)} fill={brew.whipped} /><Path d={`M${k * 0.3} ${y - 15}Q${k * 0.9} ${y - 15} ${k} ${y}H${k * 0.4}Q${k * 0.62} ${y - 6} ${k * 0.3} ${y - 15}z`} fill={brew.crema} /></>;
  const f = d.recipe.frappe;
  if (!f) return null;
  return (
    <>
      <Path d={whip(k, y, 23)} fill={brew.foam} />
      <Path d={`M${k * 0.3} ${y - 18}Q${k * 0.9} ${y - 18} ${k} ${y}H${k * 0.4}Q${k * 0.62} ${y - 7} ${k * 0.3} ${y - 18}z`} fill={brew.foamShade} />
      {f === "butterscotch" && <Path d={`M${-k * 0.72} ${y - 7}Q${-k * 0.4} ${y - 14} ${-k * 0.15} ${y - 8}T${k * 0.35} ${y - 9}T${k * 0.8} ${y - 5}`} fill="none" stroke={brew.toffee} strokeWidth={3.4} strokeLinecap="round" />}
      {f === "darkchoc" && [[-14, 8, 20], [-5, 16, -30], [4, 8, 40], [12, 12, 0], [-1, 5, -10]].map(([x, u, t]) => <Rect key={x} x={-3.5} y={-1.3} width={7} height={2.6} fill={brew.choc} transform={`translate(${x} ${y - u}) rotate(${t})`} />)}
      {f === "cookies" && <G transform={`translate(-9 ${y - 15}) rotate(-24)`}><Circle r={9} fill={brew.choc} /><Rect x={-9} y={-1.6} width={18} height={3.2} fill={brew.foam} /></G>}
    </>
  );
}
const whip = (k: number, y: number, h: number) => `M${-k} ${y}Q${-k - 1} ${y - h * 0.5} ${-k * 0.5} ${y - h * 0.55}Q${-k * 0.4} ${y - h} ${k * 0.05} ${y - h}Q${k * 0.5} ${y - h} ${k * 0.55} ${y - h * 0.55}Q${k + 1} ${y - h * 0.45} ${k} ${y}z`;

/** The shaded side of a glass, over the drink. */
export function VesselFront({ d }: { d: Drink }) {
  if (d.kind !== "glass") return null;
  const k = d.w / 2, b = k * 0.8;
  return <Path d={`M${k * 0.56} ${-d.h}H${k}L${b} 0H${b * 0.56}z`} fill={L.metal2} opacity={0.32} />;
}

export const rimBox = (d: Drink) => { const t = Math.max(4.4, d.h * 0.085); return { x: -d.w / 2 - t * 0.35, y: -d.h - t / 2, w: d.w + t * 0.7, h: t }; };
export function Rim({ d, color }: { d: Drink; color: string }) {
  const r = rimBox(d);
  return <Rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={color} />;
}
