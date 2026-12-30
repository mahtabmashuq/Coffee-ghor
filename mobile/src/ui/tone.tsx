import { createContext, useContext, type ReactNode } from "react";

import type { Palette } from "@/theme";

export type ColorToken = keyof Palette;

/**
 * What a control is standing on, so that it is seen there without an outline.
 * page: the flat page. surface: a sheet or a card that floats. foot: the warm sweep behind the buttons at the bottom. art: a picture, in either look.
 * On `art` the ink and the quiet words turn cream by themselves.
 */
export type Ground = "page" | "surface" | "foot" | "art";
const Ctx = createContext<Ground>("page");
export const On = ({ ground, children }: { ground: Ground; children: ReactNode }) => <Ctx.Provider value={ground}>{children}</Ctx.Provider>;
/** <Screen bg="surface"> and the cards set it. */
export const OnSurface = ({ value, children }: { value: boolean; children: ReactNode }) => <Ctx.Provider value={value ? "surface" : "page"}>{children}</Ctx.Provider>;
export const useGround = (): Ground => useContext(Ctx);

const CONTROL: Record<Ground, ColorToken> = { page: "soft", surface: "offFill", foot: "softOver", art: "veil" };
export const useControlFill = (): ColorToken => CONTROL[useContext(Ctx)];
/** The colour a word or an icon really gets: on a picture, dark ink would be lost. */
export function useTone(color: ColorToken): ColorToken {
  const on = useContext(Ctx);
  return on !== "art" ? color : color === "ink" ? "onArt" : color === "muted" || color === "dim" || color === "off" ? "onArtQuiet" : color;
}
