import { useEffect } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { isSharedValue, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { corner, ease, motion, size, usePalette } from "@/theme";
import { useGround } from "./tone";

export type Amount = number | SharedValue<number>;
export type BarProps = {
  /** 0 to 1. A number eases to its new value; a shared value is followed exactly. */
  progress: Amount;
  /** The newest part of `progress`, 0 to 1: it glows at the leading end. Take it to 0 to let it settle. */
  earned?: Amount;
  height?: number;
  /** Edge to edge under a picture: square ends and no glow. */
  flush?: boolean;
  /** On `art` the empty part is a dark veil. */
  over?: "page" | "art";
  style?: StyleProp<ViewStyle>;
};

/** A number becomes a shared value that eases to each new number; a shared value passes straight through. */
export function useAmount(amount: Amount): SharedValue<number> {
  const still = useStill();
  const live = isSharedValue<number>(amount);
  const target = live ? 0 : amount;
  const own = useSharedValue(target);
  useEffect(() => { if (!live) own.value = still ? target : ease(target, motion.arrive); }, [live, target, still, own]);
  return live ? amount : own;
}

/**
 * A line of light that fills: the timer under its picture, XP to the next level. It is the drawing of a number,
 * so the words next to it must say that number. Screen readers get the words and not the line.
 */
export function Bar({ progress, earned = 0, height = size.bar, flush, over = "page", style }: BarProps) {
  const p = usePalette(), ground = useGround();
  const all = useAmount(progress), fresh = useAmount(earned);
  const round = flush ? {} : corner(height / 2);
  // The whole line slides in from the left, so its bright end is always the leading one.
  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: `${(Math.min(1, Math.max(0, all.value)) - 1) * 100}%` }] }));
  const glow = useAnimatedStyle(() => ({ opacity: Math.min(1, fresh.value * 12), width: `${Math.min(1, Math.max(0, fresh.value)) * 100}%` }));
  return (
    <View aria-hidden pointerEvents="none" style={[{ height, overflow: "hidden", backgroundColor: over === "art" ? p.veil : ground === "surface" ? p.offFill : p.rimTrack, ...round }, style]}>
      <Animated.View style={[{ width: "100%", height: "100%", ...round, overflow: "hidden", backgroundColor: p.accent, backgroundImage: `linear-gradient(to right, ${over === "art" ? p.accent : p.barLow}, ${over === "art" ? p.barHigh : p.accent} 78%, ${p.barHigh})` }, fill]}>
        <Animated.View style={[{ position: "absolute", right: 0, top: 0, bottom: 0, backgroundColor: p.barHigh }, glow]} />
      </Animated.View>
    </View>
  );
}
