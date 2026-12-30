/**
 * The kitchen every scene stands in, and the few moving parts scenes are built from.
 *
 * Drawing units: x = 0 is the middle of the screen, y = 0 is where things stand on the counter, up is negative.
 * At 390 points wide one unit is about one point. A scene names the box its subject needs and the stage picks
 * the viewBox that shows all of it, so nothing is ever stretched.
 *
 * Only plain views move (transform and opacity). Each one carries its own small Svg that never redraws, and liquids
 * are uncovered by a clipping view, so there are no clip or gradient ids at all.
 */
import { useIsFocused } from "expo-router";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, isSharedValue, LinearTransition, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from "react-native-reanimated";
import Svg from "react-native-svg";
import { isWorkletFunction } from "react-native-worklets";

import { motion, usePalette, type Palette } from "@/theme";

export type Box = readonly [x: number, y: number, w: number, h: number];
/** What the subject needs: how far it reaches left, right and up. */
export type Reach = { left: number; right: number; top: number };

type StageValue = {
  c: Palette;
  /** Points per drawing unit. */
  s: number;
  /** The visible frame in drawing units. */
  frame: { x: number; y: number; w: number; h: number };
  still: boolean;
  /** 0 to 1 over CLOCK ms, for ever. Every ambient loop is a whole number of turns of it. */
  clock: SharedValue<number>;
  /** Milliseconds since the scene appeared, up to ENTER. */
  enter: SharedValue<number>;
};
const Ctx = createContext<StageValue | null>(null);
export function useStage(): StageValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("Scene parts need a Kitchen");
  return v;
}

const CLOCK = 12_000;
export const ENTER = 5200;

export type KitchenProps = {
  width: number;
  height: number;
  /** Height of the counter at the bottom of the drawing. */
  counterHeight: number;
  /** Space at the top (status bar, header) that shows only wall. */
  topInset?: number;
};

const glide = LinearTransition.duration(motion.arrive).easing(Easing.bezier(0.22, 1, 0.36, 1));

/** The wall and the counter. They stay while the things on the counter change; with `moving` a new counter height slides there. */
export function Room({ width, height, counterHeight, topInset = 0, moving = false, children }: KitchenProps & { moving?: boolean; children: ReactNode }) {
  const c = usePalette();
  const still = useReducedMotion();
  const wall = Math.max(0, height - counterHeight);
  const lip = Math.min(8, counterHeight * 0.3), slab = Math.min(counterHeight - lip, 22), band = wall - (wall - topInset) * 0.4;
  const layout = moving && !still ? glide : undefined;
  const bar = (top: number, h: number, color: string) => <Animated.View layout={layout} style={{ position: "absolute", left: 0, width, top, height: h, backgroundColor: color }} />;
  return (
    <View style={{ width, height, overflow: "hidden", backgroundColor: c.wall }} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Always the same height, so a move only slides them and never shows wall under the counter. */}
      {bar(band, 1000, c.wallLow)}
      {bar(wall, 1000, c.counter)}
      {bar(wall + slab, lip, c.counterEdge)}
      {children}
    </View>
  );
}

/** What stands on the counter, with its own clock. */
export function Stand({ width, height, counterHeight, topInset = 0, reach, children }: KitchenProps & { reach: Reach; children: ReactNode }) {
  const c = usePalette();
  const still = useReducedMotion();
  const focused = useIsFocused();
  const clock = useSharedValue(0);
  const enter = useSharedValue(still ? ENTER : 0);

  useEffect(() => {
    enter.value = still ? ENTER : withTiming(ENTER, { duration: ENTER, easing: Easing.linear });
  }, [enter, still]);
  useEffect(() => {
    if (still || !focused) return;
    // Resumes where it stopped, then loops from the start.
    clock.value = withTiming(1, { duration: CLOCK * (1 - clock.value), easing: Easing.linear }, (done) => {
      "worklet";
      if (!done) return;
      clock.value = 0;
      clock.value = withRepeat(withTiming(1, { duration: CLOCK, easing: Easing.linear }), -1, false);
    });
    return () => cancelAnimation(clock);
  }, [clock, still, focused]);

  const stand = Math.min(8, counterHeight * 0.25); // things stand a little in front of the wall
  const wall = Math.max(0, height - counterHeight);
  const { left, right, top } = reach;
  const s = Math.max(0.05, Math.min(width / (left + right), (wall + stand - topInset) / top));
  const v = useMemo<StageValue>(() => ({
    c, s, still, clock, enter,
    frame: { x: (right - left) / 2 - width / s / 2, y: -(wall + stand) / s, w: width / s, h: height / s },
  }), [c, s, still, clock, enter, left, right, width, height, wall, stand]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function Kitchen({ reach, children, ...room }: KitchenProps & { reach: Reach; children: ReactNode }) {
  return <Room {...room}><Stand {...room} reach={reach}>{children}</Stand></Room>;
}

function usePlace([x, y, w, h]: Box) {
  const { s, frame } = useStage();
  return { position: "absolute" as const, left: (x - frame.x) * s, top: (y - frame.y) * s, width: w * s, height: h * s };
}
function Art({ box: [x, y, w, h], children }: { box: Box; children: ReactNode }) {
  const { s } = useStage();
  return <Svg width={w * s} height={h * s} viewBox={`${x} ${y} ${w} ${h}`}>{children}</Svg>;
}

/** Something that stays put. The box must hold all of it. */
export function Still({ box, children }: { box: Box; children: ReactNode }) {
  return <View style={usePlace(box)}><Art box={box}>{children}</Art></View>;
}

/**
 * The shared values a worklet reads, also through the worklets it calls. Reanimated only looks for them in the hook's
 * own closure, so a style that calls a `pose` has to hold these itself or it would never update.
 */
function feedsOf(value: unknown, out: SharedValue<unknown>[] = []): SharedValue<unknown>[] {
  if (isSharedValue(value)) { if (!out.includes(value)) out.push(value); }
  else if (typeof value === "function") { if (isWorkletFunction(value)) for (const v of Object.values(value.__closure ?? {})) feedsOf(v, out); }
  else if (Array.isArray(value)) for (const v of value) feedsOf(v, out);
  return out;
}

/** Offsets in drawing units, turn in degrees. */
export type Pose = { x?: number; y?: number; turn?: number; sx?: number; sy?: number; o?: number };

/** Something that moves. `pose` must be a worklet. Turning and scaling happen about `pivot`. */
export function Move({ box, pivot, pose, clip = false, children }: { box: Box; pivot?: readonly [number, number]; pose: () => Pose; /** Hide what leaves the box. */ clip?: boolean; children: ReactNode }) {
  const { s } = useStage();
  const place = usePlace(box);
  // Shifted by hand: transformOrigin parses fractions differently on each platform.
  const feeds = feedsOf(pose);
  const px = pivot ? (pivot[0] - box[0] - box[2] / 2) * s : 0, py = pivot ? (pivot[1] - box[1] - box[3] / 2) * s : 0;
  const style = useAnimatedStyle(() => {
    const p = pose();
    return {
      opacity: feeds && (p.o ?? 1),
      transform: [
        { translateX: (p.x ?? 0) * s + px }, { translateY: (p.y ?? 0) * s + py },
        { rotate: `${p.turn ?? 0}deg` }, { scaleX: p.sx ?? 1 }, { scaleY: p.sy ?? 1 },
        { translateX: -px }, { translateY: -py },
      ],
    };
  });
  if (!clip) return <Animated.View style={[place, style]}><Art box={box}>{children}</Art></Animated.View>;
  return <View style={[place, { overflow: "hidden" }]}><Animated.View style={style}><Art box={box}>{children}</Art></Animated.View></View>;
}

/** Moves or fades several parts as one. No turning: it fills the whole frame. */
export function Group({ pose, children }: { pose: () => Pick<Pose, "x" | "y" | "o">; children: ReactNode }) {
  const { s } = useStage(), feeds = feedsOf(pose);
  const style = useAnimatedStyle(() => {
    const p = pose();
    return { opacity: feeds && (p.o ?? 1), transform: [{ translateX: (p.x ?? 0) * s }, { translateY: (p.y ?? 0) * s }] };
  });
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/** Uncovers a drawing as `amount` (a worklet, 0 to 1) grows: liquid up a glass, a stream down, a rim across. */
export function Reveal({ box, from, amount, children }: { box: Box; from: "bottom" | "top" | "left"; amount: () => number; children: ReactNode }) {
  const { s } = useStage(), feeds = feedsOf(amount);
  const place = usePlace(box);
  const kx = from === "left" ? -box[2] * s : 0, ky = from === "left" ? 0 : (from === "bottom" ? 1 : -1) * box[3] * s;
  const hide = useDerivedValue(() => feeds && 1 - Math.min(1, Math.max(0, amount())));
  const window = useAnimatedStyle(() => ({ transform: [{ translateX: kx * hide.value }, { translateY: ky * hide.value }] }));
  const inside = useAnimatedStyle(() => ({ transform: [{ translateX: -kx * hide.value }, { translateY: -ky * hide.value }] }));
  return (
    <Animated.View style={[place, { overflow: "hidden" }, window]}>
      <Animated.View style={[{ width: place.width, height: place.height }, inside]}><Art box={box}>{children}</Art></Animated.View>
    </Animated.View>
  );
}

/** How far `ms` is between two moments, easing out like the rest of the app. */
export function seg(ms: number, from: number, to: number): number {
  "worklet";
  const t = Math.min(1, Math.max(0, (ms - from) / (to - from)));
  return 1 - (1 - t) ** 4;
}
/** The same, at an even pace: for liquid that pours. */
export function flow(ms: number, from: number, to: number): number {
  "worklet";
  return Math.min(1, Math.max(0, (ms - from) / (to - from)));
}
export function mix(a: number, b: number, t: number): number {
  "worklet";
  return a + (b - a) * t;
}
/** -1 to 1, `turns` times per clock. */
export function sway(clock: number, turns: number, phase = 0): number {
  "worklet";
  return Math.sin((clock * turns + phase) * Math.PI * 2);
}
/** 0 to 1 and again, `turns` times per clock. */
export function saw(clock: number, turns: number, phase = 0): number {
  "worklet";
  const t = clock * turns + phase;
  return t - Math.floor(t);
}

/**
 * How far along the step is, 0 to 1. With a timer it is the timer. Without one the scene plays up to `rest`,
 * a moment that shows what the step looks like, and waits there.
 */
export function useAlong(progress: SharedValue<number> | null, rest: number, from = 300, to = 2300): SharedValue<number> {
  const { enter } = useStage();
  // Never backwards: pressing Start must not take away what the drawing has already shown.
  return useDerivedValue(() => {
    const demo = rest * flow(enter.value, from, to);
    return progress ? Math.max(demo, Math.min(1, Math.max(0, progress.value))) : demo;
  }, [progress, rest, from, to]);
}
