import { useEffect, useRef, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { motion, out } from "@/theme";

export type ArriveProps = {
  children: ReactNode;
  /** What is shown: a step, a question, a person. A new id brings the new content in. */
  id: string | number;
  /** Where it comes from. 1: the right, for going on. -1: the left, for going back. 0: from just below, for something that appears under what is already there. */
  way?: 1 | 0 | -1;
  /** Also moves the first time it is shown. For something that appears because of what was just pressed. */
  first?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Changes what is on a page without changing the page. With Reduce Motion it is simply there. */
export function Arrive({ children, id, way = 1, first = false, style }: ArriveProps) {
  const still = useStill();
  const shown = useRef(first);
  useEffect(() => { shown.current = true; }, []);
  const entering = still || !shown.current ? undefined
    : way ? FadeInRight.duration(motion.change).easing(out).withInitialValues({ opacity: 0, transform: [{ translateX: way * 28 }] })
      : FadeInDown.duration(motion.change).easing(out).withInitialValues({ opacity: 0, transform: [{ translateY: 12 }] });
  return <Animated.View key={id} entering={entering} style={style}>{children}</Animated.View>;
}
