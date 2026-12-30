import { Easing, withTiming } from "react-native-reanimated";

import { motion } from "./tokens";

/** The house curve: arrives fast and settles, like putting enamel down on stone. */
export const out = Easing.bezier(0.22, 1, 0.36, 1);

/** Eases a shared value on the house curve. */
export const ease = (to: number, ms: number = motion.change): number => {
  "worklet";
  return withTiming(to, { duration: ms, easing: out });
};

/** Critically damped, so nothing bounces, and a new target keeps the speed it had. `duration` is how long it feels. */
export const spring = {
  press: { duration: 110, dampingRatio: 1 },
  move: { duration: 240, dampingRatio: 1 },
  settle: { duration: 360, dampingRatio: 1 },
} as const;
