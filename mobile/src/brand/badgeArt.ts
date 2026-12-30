import type { BadgeId } from "../core/types.ts";
import type { Palette } from "../theme/tokens.ts";

/**
 * The eleven badges as data, in a 64 square. Each earned badge stands on a round pistachio wall, because
 * white enamel needs a wall behind it. `facet` marks paint that adds shade or detail, which the
 * "not yet" outline leaves out. Order is back to front.
 */
export type BadgeShape = {
  d: string;
  fill?: keyof Palette;
  /** A drawn line instead of a filled shape. */
  line?: keyof Palette;
  width?: number;
  facet?: true;
};

const n = (v: number) => Math.round(v * 100) / 100;
const dot = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** A pointed petal growing from (x, y), leaning `deg` from upright. */
const petal = (x: number, y: number, deg: number, len: number, w: number) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const at = (px: number, py: number) => `${n(x + px * c - py * s)} ${n(y + px * s + py * c)}`;
  return `M${at(0, 0)}C${at(-w, -len * 0.25)} ${at(-w, -len * 0.62)} ${at(0, -len)}C${at(w, -len * 0.62)} ${at(w, -len * 0.25)} ${at(0, 0)}Z`;
};
/** A sun ray: narrow at the sun, wider outside. */
const ray = (x: number, y: number, deg: number, from: number, to: number) => {
  const at = (d: number, r: number) => `${n(x + Math.sin((d * Math.PI) / 180) * r)} ${n(y - Math.cos((d * Math.PI) / 180) * r)}`;
  return `M${at(deg - 4, from)}L${at(deg - 7, to)}L${at(deg + 7, to)}L${at(deg + 4, from)}Z`;
};
const cups = (r: number) => [[32, 32], ...[0, 60, 120, 180, 240, 300].map((d) => [32 + 14.6 * Math.sin((d * Math.PI) / 180), 32 - 14.6 * Math.cos((d * Math.PI) / 180)])].map(([x, y]) => dot(x, y, r));
const drinks: (keyof Palette)[] = ["coffee", "crema", "choc", "milk", "coffeeMilk", "coffee", "foam"];

export const BADGE_ART: Record<BadgeId, BadgeShape[]> = {
  // First Cup: one enamel cup, just poured
  first: [
    { line: "steam", width: 3, d: "M31 18.5c-3.6-2.8 3.6-4.8 0-8.5" },
    { fill: "enamel", d: "M40 28h6.5a7 7 0 0 1 0 14H38.6l.6-4h7.1a3 3 0 0 0 0-6H39.6Z" },
    { fill: "enamel", d: "M17 24H43L40.5 47H19.5Z" },
    { fill: "enamelShade", facet: true, d: "M35 24H43L40.5 47H34.5Z" },
    { fill: "markRim", d: "M16 22h28a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 44 27H16a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 16 22Z" },
    { fill: "door", d: "M12 47H48L44 51.5H16Z" },
  ],
  // Regular: a tiffin carrier, packed every day
  regular: [
    { line: "markRim", width: 3.2, d: "M17 50V21C17 14.5 21 11.5 26 11.5H38C43 11.5 47 14.5 47 21V50" },
    { fill: "markRim", d: "M22 21.5C22 18.5 27 17 32 17S42 18.5 42 21.5Z" },
    { fill: "enamel", d: "M20.5 21.5H43.5V29.7H20.5Z" },
    { fill: "enamelShade", facet: true, d: "M36.5 21.5H43.5V29.7H36.5Z" },
    { fill: "door", d: "M20.5 31.2H43.5V39.4H20.5Z" },
    { fill: "counterEdge", facet: true, d: "M36.5 31.2H43.5V39.4H36.5Z" },
    { fill: "enamel", d: "M20.5 40.9H43.5V49H20.5Z" },
    { fill: "enamelShade", facet: true, d: "M36.5 40.9H43.5V49H36.5Z" },
    { fill: "markRim", d: "M15 49H49V52.5H15Z" },
  ],
  // Explorer: a nouka under sail
  explorer: [
    { line: "markShade", width: 2.6, d: "M32 9.5V40" },
    { fill: "door", d: "M18 13H46C49 20 48.5 27 45 34H19C22.5 27 22 20 18 13Z" },
    { fill: "counterEdge", facet: true, d: "M37 13H46C49 20 48.5 27 45 34H36C39.5 27 40 20 37 13Z" },
    { fill: "enamel", d: "M23 43C23 36.5 41 36.5 41 43V46H23Z" },
    { fill: "markRim", d: "M6.5 34C14 42.5 22 44 32 44S50 42.5 57.5 34C56 46 48 52 32 52S8 46 6.5 34Z" },
    { fill: "markShade", facet: true, d: "M38 43.8C47 43 53 39.5 57.5 34C56 46 49 51.5 36 52Z" },
    { line: "steam", width: 2.6, d: "M15 55.5c3-2.2 5.5-2.2 8.5 0s5.5 2.2 8.5 0 5.5-2.2 8.5 0 5.5 2.2 8.5 0" },
  ],
  // Full Menu: a round tray with every kind of drink on it
  menu: [
    { fill: "markRim", d: dot(32, 32, 24.5) },
    ...cups(6.4).map((d): BadgeShape => ({ fill: "enamel", d })),
    ...cups(4.5).map((d, i): BadgeShape => ({ fill: drinks[i], facet: true, d })),
  ],
  // Milk Master: milk poured from a clay jug
  milk: [
    { line: "door", width: 4, d: "M37.7 12.4C44.6 2.5 55.5 13.3 51.9 21.4" },
    { fill: "door", d: "M18 24.1L36.6 9.8C40 16.3 47.7 15.5 52.5 20.8C57.4 26.2 55.8 32.5 49.7 37.9C43.7 43.3 37.3 44.2 32.5 38.9C27.7 33.5 29.9 26.6 25.6 24.5Z" },
    { fill: "counterEdge", facet: true, d: "M33 12.5L36.6 9.8C40 16.3 47.7 15.5 52.5 20.8C57.4 26.2 55.8 32.5 51.7 36.1C52.8 27.8 43.6 20.3 36.7 19.3Z" },
    { line: "enamel", width: 3.6, facet: true, d: "M18.9 23.8L36.7 9.9" },
    { fill: "enamel", d: "M16 25.2C16 22.8 20.8 22.8 20.8 25.8V43H16Z" },
    { fill: "markRim", d: "M9.5 40H27.5L25 53.5H12Z" },
    { fill: "markShade", facet: true, d: "M21.5 40H27.5L25 53.5H20.5Z" },
  ],
  // Perfect Cup: a lotus fully open
  perfect: [
    ...[-72, 72, -44, 44, -16, 16].map((a): BadgeShape => ({ fill: "door", d: petal(32, 46, a, Math.abs(a) === 72 ? 25 : Math.abs(a) === 44 ? 30 : 33, 7) })),
    ...[-58, 58, -30, 30].map((a): BadgeShape => ({ fill: "enamel", d: petal(32, 47, a, Math.abs(a) === 58 ? 25 : 28, 7.5) })),
    { fill: "enamel", d: petal(32, 48, 0, 30, 8.5) },
    { fill: "enamelShade", facet: true, d: "M32 48C40.5 40.5 40.5 29.4 32 18Z" },
    { fill: "markRim", d: "M15 47C20 45.5 26 47.5 32 47.5S44 45.5 49 47C46 52.5 40 54 32 54S18 52.5 15 47Z" },
  ],
  // Crowd Pleaser: a pair of fish, for company
  crowd: [
    { fill: "markRim", d: "M42 22.5L53.5 13.5C51 19.5 51 25.5 53.5 31.5Z" },
    { fill: "markRim", d: "M8.5 23.5C15 13.5 32 11 46 22.5C32 34 15 33 8.5 23.5Z" },
    { line: "enamel", width: 2, facet: true, d: "M21.5 16.8C24.5 20.5 24.5 26 21.5 30M29 17.5C31.5 21 31.5 25 29 28.5M36 19C37.8 21.3 37.8 24 36 26.3" },
    { fill: "enamel", facet: true, d: dot(15.5, 22, 1.9) },
    { fill: "door", d: "M22 41.5L10.5 32.5C13 38.5 13 44.5 10.5 50.5Z" },
    { fill: "door", d: "M55.5 40.5C49 50.5 32 53 18 41.5C32 30 49 31 55.5 40.5Z" },
    { line: "enamel", width: 2, facet: true, d: "M42.5 47.2C39.5 43.5 39.5 38 42.5 34M35 46.5C32.5 43 32.5 39 35 35.5M28 45C26.2 42.7 26.2 40 28 37.7" },
    { fill: "enamel", facet: true, d: dot(48.5, 42, 1.9) },
  ],
  // On a Roll: the sun coming up over water
  streak: [
    ...[-78, -52, -26, 0, 26, 52, 78].map((a): BadgeShape => ({ fill: "enamel", d: ray(32, 40, a, 17, 26.5) })),
    { fill: "door", d: "M18.5 40a13.5 13.5 0 0 1 27 0Z" },
    { fill: "counterEdge", facet: true, d: "M36 27.1A13.5 13.5 0 0 1 45.5 40H36Z" },
    { fill: "markRim", d: "M8 40H56V44.5H8Z" },
    { fill: "markRim", d: "M15 47.5H49V51.5H15Z" },
  ],
  // Chef's Pick: a kalka, the way it is drawn on a sari border
  chef: [
    { fill: "markRim", d: "M29 56C17.5 56 10 48.5 10 38.5C10 27.5 19 23 26.5 17C31 13.3 33.5 7 42 7C49.5 7 53.5 12.5 51 17.5C49 21.5 43.5 21.5 42.3 17.5C41.5 15 43 13.2 44.8 13C40.5 12 38.8 15.5 40 20C41.7 26.3 48 30 48 39C48 49 40.5 56 29 56Z" },
    { line: "enamel", width: 2.4, facet: true, d: "M29 51C20.5 51 15 46 15 38.8C15 30.5 23 27.5 30 21.5C34.5 17.6 35.5 13.5 38 11.8C34.5 16.5 34.8 20 36.5 24C38.5 28.8 43 32 43 39C43 46 37.5 51 29 51Z" },
    { fill: "door", d: "M29 46.5C23 46.5 19.5 43.3 19.5 38.8C19.5 33 25.5 31.5 31.5 26.5C33 31 38.5 34 38.5 39.5C38.5 43.8 35 46.5 29 46.5Z" },
    { fill: "enamel", facet: true, d: `${dot(29, 39.8, 1.7)}${dot(29, 35.8, 1.5)}${dot(32.8, 38.5, 1.5)}${dot(31.4, 43, 1.5)}${dot(26.6, 43, 1.5)}${dot(25.2, 38.5, 1.5)}` },
  ],
  // Safety First: a thick quilted kitchen mitt
  safety: [
    { line: "markRim", width: 2.4, d: "M46 47C52.5 44 55.5 47.5 54 51C53 53.5 49.5 53.5 46 51" },
    { fill: "door", d: "M22.5 44C14 42 8.5 34 9 27C9.5 20 17 19 19.5 24.5L22 30V22C22 14 27.5 9.5 34.5 9.5S47 14 47 22V44Z" },
    { line: "counterEdge", width: 1.8, facet: true, d: "M23.5 36.5L45 15M29 42.5L46.5 25M39 43L46.5 35.5M23 21.5L44.5 43M27.5 13.5L46.5 32.5M36 10.5L46.5 21M23.5 33.5L33 43M12 25L20 38M9.8 32L16.5 23" },
    { fill: "enamel", d: "M20 41H49V54H20Z" },
    { fill: "enamelShade", facet: true, d: "M39.5 41H49V54H39.5Z" },
    { fill: "markRim", d: "M20 45.3H49V49.7H20Z" },
  ],
  // Scholar: the hurricane lantern people studied by
  scholar: [
    { line: "markRim", width: 2.8, d: "M17.5 48V25C17.5 6 46.5 6 46.5 25V48" },
    { fill: "enamel", d: "M25.5 22H38.5C45 28.5 44 36 39 42.5H25C20 36 19 28.5 25.5 22Z" },
    { fill: "enamelShade", facet: true, d: "M35 22H38.5C45 28.5 44 36 39 42.5H34.5C38.5 36 39 28.5 35 22Z" },
    { fill: "flame", d: "M32 26C33.5 30 36.5 32 36.5 36C36.5 39 34.5 41 32 41S27.5 39 27.5 36C27.5 32 30.5 30 32 26Z" },
    { fill: "markRim", d: "M28 14.5H36V18H40L41.5 23H22.5L24 18H28Z" },
    { fill: "markRim", d: "M22 42H42L47 54H17Z" },
    { fill: "markShade", facet: true, d: "M35.5 42H42L47 54H37Z" },
  ],
};
