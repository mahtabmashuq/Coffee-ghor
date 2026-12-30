import { useEffect } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { motion, size, usePalette } from "@/theme";
import { Icon } from "./Icon";
import { Press } from "./Press";

const W = 56, H = 32, KNOB = 24, GAP = 4;

/** The drawing only. <Row onToggle> uses it so the whole row is the switch. */
export function ToggleMark({ on }: { on: boolean }) {
  const p = usePalette();
  const reduced = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    at.value = reduced ? to : withTiming(to, { duration: motion.change, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  }, [on, reduced, at]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.value * (W - KNOB - GAP * 2) }] }));
  return (
    <View aria-hidden style={{ width: W, height: H, borderRadius: 10, padding: GAP, backgroundColor: on ? p.primary : p.rimOff }}>
      <Animated.View style={[{ width: KNOB, height: KNOB, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: on ? p.onPrimary : p.enamel }, knob]}>
        {on && <Icon name="check" fixed size={18} color="primary" />}
      </Animated.View>
    </View>
  );
}

export type ToggleProps = { label: string; value: boolean; onChange: (on: boolean) => void; disabled?: boolean };

/** A switch on its own. In a list, use <Row onToggle> instead. */
export function Toggle({ label, value, onChange, disabled }: ToggleProps) {
  return (
    <Press
      haptic="select" disabled={disabled} onPress={() => onChange(!value)}
      accessibilityRole="switch" accessibilityLabel={label} aria-checked={value}
      style={[{ minWidth: W, minHeight: size.touch, justifyContent: "center" }, disabled && { opacity: 0.5 }]}
    >
      <ToggleMark on={value} />
    </Press>
  );
}
