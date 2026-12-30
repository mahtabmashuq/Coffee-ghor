import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Platform, StyleSheet } from "react-native";

/** False only on iOS 18 and earlier, where the system's own corners are tighter. Our controls are capsules on every phone: the look asks for it. */
export const round = Platform.OS !== "ios" || isLiquidGlassAvailable();

/**
 * Controls are capsules at one line. The numbers are fixed on purpose: a button that grows to two lines stays a rounded block.
 * A corner inside another is the outer one minus the gap, so the two curves run side by side. Nothing around content has a corner, because nothing is around content.
 */
export const radius = {
  button: 30, touch: 24, track: 28, thumb: 24, tile: 26, tag: 12,
  /** Something that floats, or a field to type in. */
  group: 24,
  photo: 15, inset: 12, plate: 24, plateIn: 24,
  /** The tick box in a Chip. */
  check: 10,
  bar: 3, switch: 16, knob: 13, sheet: 28,
};

/** How thick the line between two rows is: one device pixel on iPhone, as in its own lists. Draw it in `hair`. */
export const hairline = Platform.OS === "ios" ? StyleSheet.hairlineWidth : 1;

/**
 * Always use this, never a bare borderRadius. iPhone only draws the continuous curve when all four corners are the same,
 * the view does not both clip and cast a shadow, and any border is on a view that clips.
 */
export const corner = (r: number) => ({ borderRadius: r, borderCurve: "continuous" }) as const;

/** A palette colour, see-through. `much` is 0 to 1. For the ends of a gradient: `linear-gradient(to top, ${p.bg}, ${clear(p.bg)})`. */
export const clear = (hex: string, much = 0): string => hex + Math.round(much * 255).toString(16).padStart(2, "0");
