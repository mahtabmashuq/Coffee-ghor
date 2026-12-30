import { useEffect } from "react";
import { View } from "react-native";
import Animated, { isSharedValue, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { corner, radius, size, space, spring, usePalette } from "@/theme";
import { Txt } from "./Txt";

export type ProgressStepsProps = {
  total: number;
  /** 0-based, like the saved step. */
  index: number;
  /** How far the current step itself has got, 0 to 1, when it has a timer. */
  current?: number | SharedValue<number>;
  /** Hides the "6 of 10" words. Only when the screen says it somewhere else. */
  hideCount?: boolean;
  /** What the steps belong to, for screen readers. */
  label?: string;
};

export function ProgressSteps({ total, index, current = 1, hideCount, label = "Recipe progress" }: ProgressStepsProps) {
  const reduced = useStill();
  const live = isSharedValue<number>(current), to = index + (live ? 0 : Math.min(1, Math.max(0, current)));
  const at = useSharedValue(to);
  useEffect(() => { at.value = reduced ? to : withSpring(to, spring.settle); }, [at, to, reduced]);
  return (
    <View
      accessible accessibilityRole="progressbar" accessibilityLabel={label}
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1} aria-valuetext={`Step ${index + 1} of ${total}`}
      style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}
    >
      <View style={{ flex: 1, flexDirection: "row", gap: total > 14 ? space.hair : space.xs }}>
        {Array.from({ length: total }, (_, i) => (
          <Part key={i} i={i} at={at} live={live && i === index ? current : null} />
        ))}
      </View>
      {!hideCount && <Txt type="smallStrong" tabular>{`${index + 1} of ${total}`}</Txt>}
    </View>
  );
}

function Part({ i, at, live }: { i: number; at: SharedValue<number>; live: SharedValue<number> | null }) {
  const p = usePalette();
  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: `${(Math.min(1, Math.max(0, at.value - i, live ? live.value : 0)) - 1) * 100}%` }] }));
  return (
    <View style={{ flex: 1, height: size.bar, ...corner(radius.bar), overflow: "hidden", backgroundColor: p.rimTrack }}>
      <Animated.View style={[{ width: "100%", height: "100%", backgroundColor: p.accent }, fill]} />
    </View>
  );
}
