import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Platform, StyleSheet } from "react-native";

/** False only on iOS 18 and earlier, where the system's own corners are tighter. */
export const round = Platform.OS !== "ios" || isLiquidGlassAvailable();

/**
 * A corner inside another is the outer one minus the gap, so the two curves run side by side.
 * Controls are capsules at one line. The numbers are fixed on purpose: a button that grows to two lines stays a rounded block.
 */
export const radius = {
  ...(round
    ? { group: 26, plate: 28, plateIn: 22, button: 30, touch: 24, track: 28, thumb: 24, tile: 12, inset: 10, tag: 12 }
    : { group: 12, plate: 18, plateIn: 12, button: 14, touch: 12, track: 13, thumb: 9, tile: 10, inset: 6, tag: 6 }),
  /** The tick box in a Chip: round on iPhone, square elsewhere. */
  check: Platform.OS === "ios" ? 10 : 5,
  bar: 4, switch: 16, knob: 12, sheet: 28,
};

/** How thick the line between two rows is: one device pixel on iPhone, as in its own lists. Draw it in `hair`. */
export const hairline = Platform.OS === "ios" ? StyleSheet.hairlineWidth : 1;

/**
 * Always use this, never a bare borderRadius. iPhone only draws the continuous curve when all four corners are the same,
 * the view does not both clip and cast a shadow, and any border is on a view that clips.
 */
export const corner = (r: number) => ({ borderRadius: r, borderCurve: "continuous" }) as const;
