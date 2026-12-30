import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { size, space, spring } from "@/theme";
import { Icon } from "./Icon";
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
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", justifyContent: "space-between", maxWidth: 400 }}>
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

/** An outline, with the gold one arriving over it: left to right going up, all together going down. */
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
      <Icon name="star" fixed size={44} color="muted" />
      <Animated.View style={[StyleSheet.absoluteFill, gold]}><Icon name="star" fixed size={44} color="ink" fill="reward" /></Animated.View>
    </View>
  );
}

/** A rating that was given. Say the number next to it, or let it say itself with `spoken`. */
export function StarRow({ value, size: side = 20, spoken = true }: { value: number; size?: number; spoken?: boolean }) {
  const stars = Math.round(value);
  return (
    <View
      accessible={spoken} accessibilityRole={spoken ? "image" : undefined} accessibilityLabel={spoken ? `${stars} ${stars === 1 ? "star" : "stars"}` : undefined}
      aria-hidden={!spoken} style={{ flexDirection: "row", gap: space.hair }}
    >
      {ALL.map((n) => <Icon key={n} name="star" size={side} color={n <= stars ? "ink" : "muted"} fill={n <= stars ? "reward" : undefined} />)}
    </View>
  );
}
