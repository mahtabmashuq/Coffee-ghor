import { kitchenDay } from "../theme/kitchen.ts";
import type { Look, Palette } from "./types.ts";

/** Product photographs on film: terracotta to cream, espresso buttons, a cream page. */
const palette: Palette = {
  ...kitchenDay,
  bg: "#F6E8D1", surface: "#FFF7E8", ink: "#1F0E08", muted: "#6B4630", dim: "#7C5F4B", off: "#6B4630",
  line: "#D8C5AE", hair: "#D3BFA8",
  primary: "#1F0E08", primaryTop: "#2E170D", primaryLow: "#1A0B06", onPrimary: "#F9EBD3",
  soft: "#E5D5BF", softOver: "rgba(255, 246, 230, 0.56)",
  chosen: "#FFF8EA", chosenTop: "#FFFBF2", onChosen: "#1F0E08",
  accent: "#A2451A", offFill: "#DCCAB3", offKnob: "#FFF8EA", onKnob: "#FFF8EA", rimOff: "#94765C",
  reward: "#B4521E", rewardTop: "#C76327", onReward: "#FFF8EA", starOff: "#DFCDB6",
  rimTrack: "#DCC8AF", barLow: "#A2451A", barHigh: "#E89B4C",
  ok: "#33611F", warn: "#8A4208", bad: "#A3261C", okSoft: "#E0E3C3", badSoft: "#F3D3BF",
  pressed: "rgba(255, 220, 180, 0.16)", scrim: "rgba(31, 14, 8, 0.58)", lift: "rgba(58, 24, 10, 0.26)",
  onArt: "#FBF0DC", onArtQuiet: "#EBCDA8", veil: "rgba(20, 8, 4, 0.67)", lit: "#F6A63E",
};

export const studio: Look = {
  name: "Studio",
  note: "Photographs, cream and terracotta",
  scheme: "light",
  palette,
  strong: { ...palette, muted: palette.ink, accent: "#7C3210", dim: "#4F3322", off: "#4F3322", line: palette.muted, hair: palette.muted, rimOff: palette.muted, soft: "#D8C3A8", softOver: "#F6E8D1", veil: "rgba(20, 8, 4, 0.86)", onArtQuiet: palette.onArt },
  bar: {
    light: { quiet: "#6B4630", chosen: "#1F0E08", fill: "rgba(255, 246, 230, 0.92)", spot: "rgba(58, 24, 10, 0.1)" },
    dark: { quiet: "#D9B690", chosen: "#FBF0DC", fill: "rgba(58, 30, 18, 0.9)", spot: "rgba(251, 226, 190, 0.15)" },
  },
  words: "above", shelf: "standing", rows: "photo", foot: true, finish: "under",
};
