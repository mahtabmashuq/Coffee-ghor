import { Image } from "expo-image";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { clear, motion, size, usePalette } from "@/theme";
import { Grain, Tile } from "./Grain";
import { useLook } from "./state";
import { tiles } from "./tiles.gen";

const FOOT = require("../../assets/look/studio-foot.webp") as number;
const SHELF = require("../../assets/look/studio-shelf.webp") as number;

/**
 * What the buttons at the foot of a page stand on. Studio: a warm sweep from cream to terracotta. Ember: the page itself, with whatever scrolls fading into it.
 * It hangs from the bottom of its parent and starts `above` points over it. <Screen footer> already has one.
 */
export function FootArt({ height }: { height: number }) {
  const p = usePalette(), look = useLook();
  const style = { position: "absolute", left: 0, right: 0, bottom: 0, height } as const;
  if (look.foot) return <Image source={FOOT} contentFit="fill" transition={0} accessible={false} pointerEvents="none" style={style} />;
  return <View pointerEvents="none" style={[style, { backgroundImage: `linear-gradient(to top, ${p.bg} ${Math.round(100 * (1 - 56 / Math.max(112, height)))}%, ${clear(p.bg)})` }]} />;
}

/** The dark shelf Studio's cut-out drinks stand on, from cream at the top to near black: put cream words on its lower two thirds. Ember needs none and draws nothing. It reaches both edges of the screen from a parent without gutters. */
export function ShelfArt({ style }: { style?: StyleProp<ViewStyle> }) {
  const look = useLook(), out = Math.min(0, (size.maxWidth - useWindowDimensions().width) / 2);
  if (look.shelf !== "standing") return null;
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: out, right: out }, style]}><Image source={SHELF} contentFit="fill" transition={0} accessible={false} style={StyleSheet.absoluteFill} /></View>;
}

/** A flat sweep of the look's own colours, dark at the top and the page at its foot, for a place with no picture of its own, such as behind a badge. */
export function Glow({ height, children, style }: { height: number; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const p = usePalette(), dark = useLook().scheme === "dark";
  return (
    <View style={[{ height, overflow: "hidden", backgroundColor: p.bg, backgroundImage: `linear-gradient(to bottom, ${dark ? p.bg : p.primary}, ${p.barLow} 42%, ${dark ? p.accent : p.barHigh} 74%, ${p.bg})` }, style]}>
      <Grain kind="surface" />
      {children}
    </View>
  );
}

/** How wide the light beside a list is. */
const LIGHT = 270;
export type Slot = { y: number; h: number; on: boolean };
/**
 * Ember's lists: light falls on the end of every row that is on, and goes out when it is switched off. `slots` are the rows, measured.
 * Row and Group do this by themselves.
 */
export function Band({ slots, height }: { slots: (Slot | undefined)[]; height: number }) {
  const p = usePalette(), window = useWindowDimensions();
  if (!height) return null;
  const bg = p.bg, none = clear(bg);
  // On a tablet the list ends before the glass does, so there the light has to end by itself.
  const wide = window.width > size.maxWidth + size.gutter * 2;
  return (
    <View aria-hidden pointerEvents="none" style={{ position: "absolute", right: 0, top: -EDGE, height: height + EDGE * 2, width: LIGHT, overflow: "hidden" }}>
      <Tile source={tiles["ember-band"]} />
      {slots.map((s, i) => {
        if (!s) return null;
        // The light starts above the first row and ends below the last one, so those two reach out to its ends.
        const before = i === 0 ? EDGE * 2 : 0, after = i === slots.length - 1 ? EDGE * 2 : 0;
        return <Dark key={i} slot={{ y: s.y - before, h: s.h + before + after, on: s.on }} />;
      })}
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: EDGE * 2, backgroundImage: `linear-gradient(to bottom, ${bg}, ${none})` }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: EDGE * 2, backgroundImage: `linear-gradient(to top, ${bg}, ${none})` }} />
      {wide && <View style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: LIGHT / 3, backgroundImage: `linear-gradient(to left, ${bg}, ${none})` }} />}
    </View>
  );
}
const EDGE = 18;
function Dark({ slot: { y, h, on } }: { slot: Slot }) {
  const p = usePalette(), still = useStill();
  const at = useSharedValue(on ? 0 : 1);
  useEffect(() => { const to = on ? 0 : 1; at.value = still ? to : withTiming(to, { duration: motion.arrive }); }, [on, still, at]);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  // All of its own row, and a soft end inside the next one, so two dark rows leave no light between them.
  const all = h + EDGE * 2, soft = Math.round((EDGE / all) * 100);
  return <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: y, height: all, backgroundImage: `linear-gradient(to bottom, ${clear(p.bg)}, ${p.bg} ${soft}%, ${p.bg} ${100 - soft}%, ${clear(p.bg)})` }, show]} />;
}
