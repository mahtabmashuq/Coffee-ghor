import { Image, type ImageRef } from "expo-image";

import { recipeById, type DrinkId, type PantryId, type SceneId, type SceneOptions } from "@/core/index.ts";
import { art, type ArtName } from "./art.gen";
import { looks, type LookId } from "./looks";

export type { ArtName };

/** The kinds of picture and their size in points. */
const POINTS: Record<string, [number, number]> = { home: [390, 560], recipe: [390, 440], finish: [390, 500], scene: [390, 430], ing: [56, 56], pantry: [390, 300], learn: [390, 300], level: [390, 300], badge: [112, 146], size: [390, 300] };
const CUP: Record<"standing" | "arch", [number, number]> = { standing: [120, 160], arch: [112, 146] };
/** What stays in view when a look says nothing about it: the cup, and for a cup on the shelf its foot. */
const FOCUS: Record<string, [number, number]> = { home: [0.5, 0.55], recipe: [0.6, 0.5], finish: [0.5, 0.4], scene: [0.5, 0.55], cup: [0.5, 1], pantry: [0.75, 0.4], learn: [0.75, 0.4], level: [0.5, 0.5] };

export type Shot = { source: number | null; w: number; h: number; focus: [number, number]; scale?: number; left?: number; sides?: number };
export function shot(look: LookId, name: ArtName): Shot {
  const kind = name.split("-")[0], own = art[look];
  const [w, h] = own.sizes[name] ?? (kind === "cup" ? CUP[looks[look].shelf] : POINTS[kind]);
  return { source: own.pictures[name] ?? null, w, h, focus: own.focus[name] ?? FOCUS[kind] ?? [0.5, 0.5] };
}

/** On a tablet a picture that covered the whole width would be mostly its middle. It is never cropped to less than this share of its height; the sides are made up by SceneArt and HeroArt. */
const CLOSEST = 1.4;
/**
 * Covers a box with a picture and keeps `focus` as near the middle as the edges allow. Everything laid over a picture uses the same sum, so it stays on it.
 * `scale` draws it smaller than the box is wide, but always as high. `left` puts its left edge there. HeroArt makes up the sides.
 */
export function cover(boxW: number, boxH: number, { w, h, focus, scale: asked, left }: Pick<Shot, "w" | "h" | "focus" | "scale" | "left">): { left: number; top: number; width: number; height: number; scale: number } {
  const wide = boxW / w, tall = boxH / h;
  const scale = Math.max(tall, asked ?? Math.min(wide, boxW > 500 ? tall * CLOSEST : wide)), width = w * scale, height = h * scale;
  const place = (box: number, all: number, at: number) => (all < box ? (box - all) / 2 : Math.min(0, Math.max(box - all, box / 2 - at * all)));
  return { left: left ?? place(boxW, width, focus[0]), top: place(boxH, height, focus[1]), width, height, scale };
}

/** The picture for a step. `serve` is the drink itself. */
export function sceneName(scene: SceneId, options: SceneOptions | undefined, drink: DrinkId): ArtName {
  return scene === "serve" ? `recipe-${drink}` : scene === "water" && options?.cold ? "scene-water-cold" : `scene-${scene}`;
}

/** Drinks that look like no other from above. */
const OWN_FINISH: Partial<Record<DrinkId, ArtName>> = { dalgona: "finish-whipped", fdarkchoc: "finish-darkchoc", fcookies: "finish-cookies" };
/** The picture for a finished drink, from above. */
export function finishName(drink: DrinkId): ArtName {
  const r = recipeById(drink), own = OWN_FINISH[drink];
  return own ? own : r.frappe ? "finish-frappe" : r.ice ? "finish-iced" : r.milk ? "finish-foam" : "finish-crema";
}
export const thingName = (id: PantryId): ArtName => `ing-${id}`;

/** Decoded pictures that are kept until they are drawn. A large one takes about 6 MB, so there are never more than this. */
const KEEP = 3;
/** The oldest first. Null while it is being decoded. */
const held = new Map<number, ImageRef | null>();
/** Decodes pictures that are about to be needed, such as the next step's, and keeps them for the view that draws them. Name them in the order they are needed. */
export function prefetchArt(look: LookId, names: readonly ArtName[]): void {
  const sources = new Set(names.map((name) => shot(look, name).source).filter((s) => s !== null));
  for (const source of [...sources].slice(0, KEEP).reverse()) {
    const known = held.get(source);
    held.delete(source);
    held.set(source, known ?? null);
    if (known !== undefined) continue;
    Image.loadAsync(source).then((ref) => { if (held.has(source)) held.set(source, ref); }, () => { held.delete(source); });
  }
  for (const source of [...held.keys()].slice(0, Math.max(0, held.size - KEEP))) held.delete(source);
}
/** A picture that is decoded already, or null. A view must go on drawing the one it began with. */
export const heldArt = (source: number | null): ImageRef | null => (source === null ? null : held.get(source) ?? null);
/** For a screen that goes away: what it had ready is not needed any more. */
export const forgetArt = (): void => held.clear();
