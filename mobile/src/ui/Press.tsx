import { useEffect, useState } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { feel } from "@/lib/feel";
import { motion } from "@/theme";

const Box = Animated.createAnimatedComponent(Pressable);

export type Feel = keyof typeof feel | "none";
export type PressProps = Omit<PressableProps, "style" | "children"> & {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Touch feedback when the press counts. "none" if the action gives its own. */
  haptic?: Feel;
};

/** Anything you can press: it gives by 2% under the finger. With Reduce Motion it dims instead. */
export function Press({ haptic = "press", onPress, onPressIn, onPressOut, style, disabled, ...rest }: PressProps) {
  const reduced = useReducedMotion();
  const [down, setDown] = useState(false);
  const scale = useSharedValue(1);
  useEffect(() => { if (!reduced) scale.value = withTiming(down ? 0.98 : 1, { duration: motion.press }); }, [down, reduced, scale]);
  const move = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Box
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      aria-disabled={disabled ? true : rest["aria-disabled"]}
      onPressIn={(e) => { setDown(true); onPressIn?.(e); }}
      onPressOut={(e) => { setDown(false); onPressOut?.(e); }}
      onPress={(e) => { if (haptic !== "none") feel[haptic](); onPress?.(e); }}
      style={[style, move, reduced && down && { opacity: 0.75 }]}
    />
  );
}
