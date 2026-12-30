import { useEffect, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { ease, motion } from "@/theme";

type SlideProps = {
  children: ReactNode;
  /** Where it comes from, in points: from the right when `x` is above 0, from below when `y` is. None: it is simply there. */
  x?: number;
  y?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * New words come in once, when they are mounted: give it a key. Not an `entering` animation with its own first values: in a browser
 * Reanimated takes such a view out of the page a second after it has arrived, and what follows slides under it.
 */
export function Slide({ children, x = 0, y = 0, style }: SlideProps) {
  const there = useStill() || (!x && !y);
  const at = useSharedValue(there ? 1 : 0);
  useEffect(() => { at.value = there ? 1 : ease(1, motion.change); }, [there, at]);
  const come = useAnimatedStyle(() => ({ opacity: at.value, transform: [{ translateX: (1 - at.value) * x }, { translateY: (1 - at.value) * y }] }));
  return <Animated.View style={[style, come]}>{children}</Animated.View>;
}
