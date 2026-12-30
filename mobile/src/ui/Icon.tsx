import { SymbolView, type SFSymbol } from "expo-symbols";
import { Platform, View } from "react-native";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

import { usePalette } from "@/theme";
import { useTone, type ColorToken } from "./tone";
import { useTextScale } from "./textScale";

/** A path is a string. c: circle, e: ellipse with an optional turn in degrees, r: rect with a corner radius. */
type Shape =
  | string
  | { c: [cx: number, cy: number, r: number] }
  | { e: [cx: number, cy: number, rx: number, ry: number, turn?: number] }
  | { r: [x: number, y: number, w: number, h: number, rx: number] };

const shapes = <K extends string>(all: Record<K, Shape[]>): Record<K, Shape[]> => all;

/** One stroke set on a 24 grid, carried over from the web app, plus the few the native app needs. */
const ICONS = shapes({
  cup: ["M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z", "M16 11h1.5a2.5 2.5 0 0 1 0 5H16", "M8 3.5c-.7 1 .7 1.7 0 3M12 3.5c-.7 1 .7 1.7 0 3"],
  jar: ["M7 3.5h10", "M8 3.5V6L6 8.5V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8.5L16 6V3.5", "M6 12.5h12"],
  learn: ["M2.5 9 12 4.5 21.5 9 12 13.5z", "M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11", "M21.5 9v5"],
  back: ["M15 5.5 8.5 12l6.5 6.5"],
  next: ["M9 5.5 15.5 12 9 18.5"],
  x: ["M6 6l12 12M18 6 6 18"],
  clock: [{ c: [12, 13, 8] }, "M12 9v4l2.5 2", "M9.5 2.5h5"],
  users: [{ c: [9, 8, 3.5] }, "M2.5 20a6.5 6.5 0 0 1 13 0", "M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"],
  minus: ["M5 12h14"],
  plus: ["M12 5v14M5 12h14"],
  check: ["M5 12.5 9.5 17 19 7"],
  star: ["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"],
  flame: ["M12 3c3 3.6 6 6.6 6 10.5a6 6 0 0 1-12 0c0-2.4 1.4-4 2.5-5 .3 2 1.3 3 2.5 3-1-3 0-6 1-8.5z"],
  bolt: ["M13 2.5 5 13.5h6l-1 8 8-11h-6z"],
  sugar: [{ r: [5, 5, 14, 14, 2] }, "M5 12h14M12 5v14"],
  bean: [{ e: [12, 12, 6, 8.5, 35] }, "M8.3 17.2c2.3-2.6 1.6-7.6 7.4-10.4"],
  milk: ["M8.5 2.5h7", "M9 2.5V6L7 9v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9l-2-3V2.5", "M7 13.5c1.7-.8 3.3.8 5 0s3.3-.8 5 0"],
  moka: ["M7 21h10l-1.6-8.5H8.6z", "M8.6 12.5 9.5 9h5l.9 3.5", "M9.5 9l-.6-4.5h6.2L14.5 9", "M15.2 6.2l3.3-1.4v4.4", "M12 4.5V2.5"],
  shield: ["M12 3l7 3v5.2c0 4.4-3 7.9-7 9.8-4-1.9-7-5.4-7-9.8V6z", "M9 12l2 2 4-4.2"],
  trophy: ["M8 3.5h8v5.5a4 4 0 0 1-8 0z", "M8 5.5H5a3 3 0 0 0 3 4.3M16 5.5h3a3 3 0 0 1-3 4.3", "M12 13v4M8.5 20.5h7M10 17h4v3.5h-4z"],
  refresh: ["M20 11a8 8 0 0 0-14.3-4.6L4 8.5", "M4 4v4.5h4.5", "M4 13a8 8 0 0 0 14.3 4.6l1.7-2.1", "M20 20v-4.5h-4.5"],
  play: ["M8 5.5v13l10-6.5z"],
  stop: [{ r: [6.5, 6.5, 11, 11, 2] }],
  kettle: ["M5 20.5h14l-1.4-8.3a5.7 5.7 0 0 0-11.2 0z", "M9 5.5h6M12 3.5v2", "M17.8 11.5 21 8.5"],
  scale: [{ r: [3, 8.5, 18, 12, 2] }, { c: [12, 14.5, 3] }, "M12 14.5l1.7-1.7M8 5h8"],
  thermo: ["M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z", "M12 9v7.5"],
  grinder: ["M7 10h10l-1.2 10.5H8.2z", "M9 10V6.5h6V10", "M12 6.5V3M9.5 3h5"],
  frother: ["M12 2.5v11", "M10 2.5h4", { e: [12, 16.5, 3, 3.5] }, "M9.5 15h5M9.3 18h5.4"],
  pitcher: ["M6.5 5h11l-1.3 15.5H7.8z", "M17.5 8.5l3-2.5", "M6.5 5 5 3.5"],
  flask: ["M8.5 2.5h7v3.5h-7z", "M7.5 6h9v13a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z", "M7.5 11h9"],
  ice: ["M5 4h14l-2 16.5H7z", { r: [8.5, 8.5, 3.5, 3.5, 0.6] }, { r: [12, 13, 3.5, 3.5, 0.6] }],
  blender: ["M7 3.5h10l-1.5 11h-7z", "M7.5 14.5h9l1 6h-11z", "M11 7.5h3M11 10.5h2.5", { c: [12, 17.6, 0.6] }],
  cookie: [{ c: [12, 12, 8.5] }, { c: [9, 9.5, 0.9] }, { c: [14.5, 8.5, 0.9] }, { c: [15, 14, 0.9] }, { c: [9.5, 15, 0.9] }, { c: [12, 12, 0.6] }],
  choc: [{ r: [5, 3.5, 14, 17, 2] }, "M5 9.2h14M5 14.8h14M12 3.5v17"],
  leaf: ["M5 19c0-8 5-13 14-14-1 9-6 14-14 14z", "M5 19 13 11"],
  drop: ["M12 3c3.5 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.5 6-11z"],
  can: ["M6 6.5h12v13a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5z", { e: [12, 6.5, 6, 2] }, "M6 12h12"],
  spark: ["M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.6 2.6M15.1 15.1l2.6 2.6M17.7 6.3l-2.6 2.6M8.9 15.1l-2.6 2.6"],
  compass: [{ c: [12, 12, 9] }, "M15.5 8.5 13.5 13.5 8.5 15.5l2-5z"],
  medal: [{ c: [12, 15, 5.5] }, "M8.5 10.7 6 3h4l2 5M15.5 10.7 18 3h-4l-2 5", "M12 12.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"],
  crowd: [{ c: [7, 8, 2.5] }, { c: [17, 8, 2.5] }, { c: [12, 6.5, 3] }, "M2.5 19a4.5 4.5 0 0 1 7-3.8M21.5 19a4.5 4.5 0 0 0-7-3.8M7 20a5 5 0 0 1 10 0"],
  share: ["M12 3.5v11", "M8 7.5l4-4 4 4", "M8.5 10.5H7a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1.5"],
  copy: [{ r: [8.5, 8.5, 11, 11, 2] }, "M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"],
  paste: [{ r: [5.5, 4.5, 13, 16, 2] }, "M9.5 4.5v-1h5v1", "M9 10h6M9 14h6"],
  crank: ["M7 11h10l-1.2 9.5H8.2z", "M9 11V8h6v3", "M12 8V4.5h5", { c: [18, 4.5, 1.6] }],
  book: ["M4 4.5h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z", "M20 4.5h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"],
  // Native app only
  warn: ["M12 4 2.8 19.5h18.4z", "M12 10v4", "M12 16.9v.1"],
  bad: [{ c: [12, 12, 8.8] }, "M12 7.5v5.2", "M12 16.2v.1"],
  tip: ["M9 17.5h6", "M10 20.8h4", "M9 17.5c0-2.2-2.7-3.6-2.7-7a5.7 5.7 0 0 1 11.4 0c0 3.4-2.7 4.8-2.7 7"],
});

export type IconName = keyof typeof ICONS;

/**
 * On iPhone the glyphs that belong to the system are the system's own, next to its tab bar and share sheet.
 * The coffee set stays ours, and so do minus and plus: a symbol is fitted to its box, which would make the two uneven.
 * The number is the size of the ink on a 24 point icon.
 */
const SF: Partial<Record<IconName, [SFSymbol, number]>> = {
  back: ["chevron.backward", 17], next: ["chevron.forward", 14], x: ["xmark", 16], check: ["checkmark", 16],
  share: ["square.and.arrow.up", 22], copy: ["doc.on.doc", 21], paste: ["doc.on.clipboard", 21], refresh: ["arrow.clockwise", 20],
  clock: ["clock", 20], play: ["play.fill", 16], stop: ["stop.fill", 15],
  warn: ["exclamationmark.triangle.fill", 22], bad: ["exclamationmark.circle.fill", 22], tip: ["lightbulb.fill", 22],
};
export type { ColorToken };

/** Core gives icon names as plain strings. An unknown one falls back to a cup rather than drawing nothing. */
export const iconName = (name: string): IconName => (Object.hasOwn(ICONS, name) ? (name as IconName) : "cup");

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorToken;
  /** Fills the shape, for a chosen star. */
  fill?: ColorToken;
  /** Keeps its size. Otherwise it grows a little with the phone's text, up to 1.4 times. */
  fixed?: boolean;
};

/** Always decorative: the control or the words next to it carry the meaning. */
export function Icon({ name, size = 24, color: asked = "ink", fill, fixed }: IconProps) {
  const p = usePalette();
  const color = useTone(asked);
  const scale = Math.min(1.4, Math.max(1, useTextScale()));
  const side = fixed ? size : Math.round(size * scale);
  const sf = Platform.OS === "ios" && !fill && SF[name];
  if (sf) {
    return (
      <View aria-hidden style={{ width: side, height: side, flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
        <SymbolView name={sf[0]} size={(sf[1] * side) / 24} weight="bold" tintColor={p[color]} resizeMode="scaleAspectFit" type="monochrome" />
      </View>
    );
  }
  // The line keeps its weight against the words at every size, instead of growing with the drawing.
  const points = side <= 24 ? 2.2 : side <= 48 ? 2.2 + (side - 24) * 0.04 : 3.2 + (side - 48) * 0.03;
  return (
    <Svg
      width={side} height={side} viewBox="0 0 24 24" aria-hidden style={{ flexShrink: 0 }}
      fill={fill ? p[fill] : "none"} stroke={p[color]} strokeWidth={(points * 24) / side} strokeLinecap="round" strokeLinejoin="round"
    >
      {ICONS[name].map((s, i) => {
        if (typeof s === "string") return <Path key={i} d={s} />;
        if ("c" in s) return <Circle key={i} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} />;
        if ("r" in s) return <Rect key={i} x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4]} />;
        const [cx, cy, rx, ry, turn] = s.e;
        return <Ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={turn ? `rotate(${turn} ${cx} ${cy})` : undefined} />;
      })}
    </Svg>
  );
}
