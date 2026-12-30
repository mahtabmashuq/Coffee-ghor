import { kitchenNight } from "../theme/kitchen.ts";
import type { Look, Palette } from "./types.ts";

/** One warm light in a dark kitchen. */
const palette: Palette = {
  ...kitchenNight,
  bg: "#0B0403", surface: "#1C0D06", ink: "#FFEFD6", muted: "#DDB68B", dim: "#A67E58", off: "#B48D66",
  line: "#3A2114", hair: "#2B170D",
  primary: "#F6A63E", primaryTop: "#FFCC82", primaryLow: "#F09A34", onPrimary: "#1C0B04",
  soft: "#261208", softOver: "#261208",
  chosen: "#F6A63E", chosenTop: "#FFCC82", onChosen: "#1C0B04",
  accent: "#F6A63E", offFill: "#3A2114", offKnob: "#B58E6C", onKnob: "#FFF6E4", rimOff: "#8A6344",
  reward: "#EE8A28", rewardTop: "#FFE2A8", onReward: "#1C0B04", starOff: "#4A2A17",
  rimTrack: "#2E180D", barLow: "#8A300C", barHigh: "#FFE6BC",
  ok: "#A9CB83", warn: "#F6B25C", bad: "#FF9478", okSoft: "#1B2511", badSoft: "#3A130A",
  pressed: "rgba(70, 24, 2, 0.2)", scrim: "rgba(5, 2, 1, 0.74)", lift: "rgba(0, 0, 0, 0.6)",
  onArt: "#FFEFD6", onArtQuiet: "#E9C79E", veil: "rgba(20, 9, 4, 0.68)", lit: "#F6A63E",
};

export const ember: Look = {
  name: "Ember",
  note: "One warm light in a dark kitchen",
  scheme: "dark",
  palette,
  strong: { ...palette, muted: palette.ink, dim: palette.muted, off: palette.muted, line: palette.muted, hair: palette.dim, rimOff: palette.muted, soft: "#3A2114", softOver: "#3A2114", veil: "rgba(20, 9, 4, 0.88)", onArtQuiet: palette.onArt },
  bar: {
    light: { quiet: "#6B4630", chosen: "#86360A", fill: "rgba(255, 245, 226, 0.94)", spot: "rgba(140, 66, 16, 0.13)" },
    dark: { quiet: "#DDB68B", chosen: "#F6A63E", fill: "rgba(38, 17, 8, 0.93)", spot: "rgba(255, 190, 120, 0.16)" },
  },
  words: "below", shelf: "arch", rows: "light", foot: false, finish: "inside",
};
