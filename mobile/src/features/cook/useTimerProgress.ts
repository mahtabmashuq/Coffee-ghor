import { useEffect } from "react";
import { AppState } from "react-native";
import { cancelAnimation, Easing, ReduceMotion, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";

import { motion } from "@/theme";
import { progress, type RunningTimer } from "@/timer/clock";

/** How far a timer has got, 0 to 1. One linear animation to the timer's end time drives the scene and the rim together. */
export function useTimerProgress(timer: RunningTimer | null): SharedValue<number> {
  const reduced = useReducedMotion();
  const at = useSharedValue(0);
  // The provider makes a new object when the alert id arrives, so depend on the times only.
  const endAt = timer?.endAt ?? 0, total = timer?.total ?? 0;
  useEffect(() => {
    if (!endAt) {
      at.value = reduced ? 0 : withTiming(0, { duration: motion.change });
      return;
    }
    const sync = () => {
      const now = Date.now();
      cancelAnimation(at);
      at.value = progress({ drink: "", step: 0, alertId: null, endAt, total }, now);
      // Reduce Motion would make withTiming jump to the end, so there the value is set once a second instead.
      if (!reduced && endAt > now) at.value = withTiming(1, { duration: endAt - now, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    };
    sync();
    const id = reduced ? setInterval(sync, 1000) : undefined;
    // Animations stand still while the app is away.
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") sync(); });
    return () => { clearInterval(id); sub.remove(); };
  }, [at, endAt, total, reduced]);
  return at;
}
