import { useRef, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { feel } from "@/lib/feel";
import { corner, motion, radius, space, spring, usePalette } from "@/theme";

const Box = Animated.createAnimatedComponent(Pressable);
const fade = Easing.out(Easing.quad);

export type Feel = keyof typeof feel | "none";
/**
 * What the finger does to it.
 * button: a solid thing. It gives, and its colour changes.
 * give: a thing standing on a shelf. It gives, with no box around it.
 * row: a row in a list. It fills a little past its words and does not move.
 * dim: bare words or an icon.
 * none: the option that is already chosen.
 */
export type Feedback = "button" | "give" | "row" | "dim" | "none";
export type PressProps = Omit<PressableProps, "style" | "children"> & {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Touch feedback when the press counts. "none" if the action gives its own, or only opens a page. */
  haptic?: Feel;
  feedback?: Feedback;
  ref?: React.Ref<ComponentRef<typeof Pressable>>;
};

/** Anything you can press. With Reduce Motion nothing changes size, but the colour still answers. */
export function Press({ haptic = "press", feedback = "button", onPress, onPressIn, onPressOut, onLayout, style, disabled, children, ...rest }: PressProps) {
  const p = usePalette();
  const still = useStill();
  const width = useRef(0);
  const down = useSharedValue(0), scale = useSharedValue(1);
  const dims = feedback === "dim" || (feedback === "give" && still);
  const ripple = feedback === "row" && Platform.OS === "android";
  const box = useAnimatedStyle(() => ({ opacity: dims ? 1 - down.value * 0.45 : 1, transform: [{ scale: scale.value }] }), [dims]);

  // Written straight from the touch. Waiting for a render would show the first frame late.
  const press = () => {
    if (feedback === "none") return;
    if (feedback === "button") down.value = still ? 1 : withTiming(1, { duration: motion.press, easing: fade });
    else down.value = 1;
    if (still || (feedback !== "button" && feedback !== "give")) return;
    // The same few points under the finger, so a small button has to give more.
    scale.value = withSpring(feedback === "give" ? 0.96 : width.current >= 100 ? 0.97 : 0.92, spring.press);
  };
  const release = () => {
    down.value = still ? 0 : withTiming(0, { duration: feedback === "row" ? 250 : 200, easing: fade });
    scale.value = still ? 1 : withSpring(1, spring.move);
  };
  return (
    <Box
      accessibilityRole="button"
      // A finger that is only scrolling passes over rows without lighting them up.
      unstable_pressDelay={feedback === "row" ? 50 : 0}
      android_ripple={ripple ? { color: p.soft, foreground: false } : undefined}
      {...rest}
      disabled={disabled}
      aria-disabled={disabled ? true : rest["aria-disabled"]}
      onLayout={(e) => { width.current = e.nativeEvent.layout.width; onLayout?.(e); }}
      onPressIn={(e) => { press(); onPressIn?.(e); }}
      onPressOut={(e) => { release(); onPressOut?.(e); }}
      onPress={(e) => { if (haptic !== "none") feel[haptic](); onPress?.(e); }}
      style={[style, box]}
    >
      {feedback === "row" && !ripple && <Shade down={down} color={p.soft} behind />}
      {children}
      {feedback === "button" && <Shade down={down} color={p.pressed} under={style} />}
    </Box>
  );
}

/** The colour of a press. It follows the corner of what it covers, inside any border. */
function Shade({ down, color, under, behind }: { down: SharedValue<number>; color: string; under?: StyleProp<ViewStyle>; behind?: boolean }) {
  const show = useAnimatedStyle(() => ({ opacity: down.value }));
  const { borderRadius, borderWidth } = StyleSheet.flatten(under) ?? {};
  // Rows have no box, so the fill reaches past the words on both sides.
  const reach = behind && { left: -space.md, right: -space.md };
  const r = (typeof borderRadius === "number" ? borderRadius : behind ? radius.inset : 0) - (typeof borderWidth === "number" ? borderWidth : 0);
  // A browser paints anything positioned over a plain svg, so being the first child does not put it behind the icons there.
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, reach, corner(Math.max(0, r)), { backgroundColor: color }, behind && Platform.OS === "web" && { zIndex: -1 }, show]} />;
}
