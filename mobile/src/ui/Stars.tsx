import { useEffect, useId, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { useStill } from "@/lib/access";
import { size, space, spring, usePalette } from "@/theme";
import { Press } from "./Press";

const ALL = [1, 2, 3, 4, 5];

export type StarsProps = {
  /** 0 when nothing is chosen yet. */
  value: number;
  onChange: (stars: number) => void;
  /** Whose cup: "Person 1 of 3: how was your cup?" */
  label: string;
};

/** Five labelled buttons, so every star can be reached by touch, by VoiceOver and by a switch. */
export function Stars({ value, onChange, label }: StarsProps) {
  const before = useRef(value);
  const from = before.current;
  useEffect(() => { before.current = value; }, [value]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", justifyContent: "space-between", maxWidth: 400, marginHorizontal: -space.xs }}>
      {ALL.map((n) => (
        <Press
          key={n} feedback="give" haptic={value === n ? "none" : "select"} onPress={() => onChange(n)}
          accessibilityRole="radio" accessibilityLabel={n === 1 ? "1 star" : `${n} stars`} aria-checked={value === n}
          style={{ flex: 1, maxWidth: 72, minWidth: size.touch, height: size.button, alignItems: "center", justifyContent: "center" }}
        >
          <Star on={n <= value} wait={Math.max(0, n - from - 1) * 35} />
        </Press>
      ))}
    </View>
  );
}

/** Rounded and solid. The given one is painted from its bright top down; the other keeps an edge that can be seen. */
const STAR = "M12 1.9c.5 0 .9.3 1.1.7l2.5 5.2 5.7.8c1.1.2 1.5 1.4.7 2.2l-4.1 4 1 5.7c.2 1.1-1 1.9-1.9 1.4L12 19.2l-5.1 2.7c-1 .5-2.1-.3-1.9-1.4l1-5.7-4.1-4c-.8-.8-.4-2 .7-2.2l5.7-.8 2.5-5.2c.2-.4.7-.7 1.2-.7z";
function Shape({ side, on }: { side: number; on: boolean }) {
  const p = usePalette();
  const id = useId().replace(/\W/g, "");
  return (
    <Svg width={side} height={side} viewBox="0 0 24 24" aria-hidden>
      {on && <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={p.rewardTop} /><Stop offset="1" stopColor={p.reward} /></LinearGradient></Defs>}
      {/* The line lies inside the shape, so both stars are the same size. */}
      <Path d={STAR} fill={on ? `url(#${id})` : p.starOff} />
      {!on && <Path d={STAR} fill="none" stroke={p.rimOff} strokeWidth={Math.max(1, 30 / side)} transform="translate(0.7 0.7) scale(0.942)" />}
    </Svg>
  );
}

/** The empty star, with the given one arriving over it: left to right going up, all together going down. */
function Star({ on, wait }: { on: boolean; wait: number }) {
  const still = useStill();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    // `wait` belongs to the change that turned this star on. It is left out below, so it cannot start the move again.
    at.value = still ? +on : on ? withDelay(wait, withSpring(1, spring.move)) : withSpring(0, spring.move);
  }, [on, still, at]);
  const gold = useAnimatedStyle(() => ({ opacity: at.value, transform: [{ scale: 0.7 + 0.3 * at.value }] }));
  return (
    <View>
      <Shape side={SIDE} on={false} />
      <Animated.View style={[StyleSheet.absoluteFill, gold]}><Shape side={SIDE} on /></Animated.View>
    </View>
  );
}
const SIDE = 50;

/** A rating that was given. Say the number next to it, or let it say itself with `spoken`. */
export function StarRow({ value, size: side = 20, spoken = true }: { value: number; size?: number; spoken?: boolean }) {
  // An average fills its last star as far as it goes: 4.5 is not five stars.
  const stars = Math.round(value * 10) / 10;
  return (
    <View
      accessible={spoken} accessibilityRole={spoken ? "image" : undefined} accessibilityLabel={spoken ? `${stars} ${stars === 1 ? "star" : "stars"}` : undefined}
      aria-hidden={!spoken} style={{ flexDirection: "row", gap: space.hair }}
    >
      {ALL.map((n) => {
        const part = stars - (n - 1);
        if (part <= 0 || part >= 1) return <Shape key={n} side={side} on={part >= 1} />;
        // The drawing has a little air at both sides.
        return (
          <View key={n}>
            <Shape side={side} on={false} />
            <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: side * (0.06 + part * 0.88), overflow: "hidden" }}><Shape side={side} on /></View>
          </View>
        );
      })}
    </View>
  );
}
