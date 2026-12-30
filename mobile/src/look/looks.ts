import { ember } from "./ember.ts";
import { studio } from "./studio.ts";
import type { Look } from "./types.ts";

/** In the order the picker shows them. */
export const looks = { studio, ember } satisfies Record<string, Look>;
export type LookId = keyof typeof looks;
export const LOOK_IDS = Object.keys(looks) as LookId[];

/** Automatic: which look a light and a dark phone get. */
export const AUTO: Record<"light" | "dark", LookId> = { light: "studio", dark: "ember" };

export type LookSetting = LookId | "auto";
export const isSetting = (v: unknown): v is LookSetting => v === "auto" || (typeof v === "string" && Object.hasOwn(looks, v));
