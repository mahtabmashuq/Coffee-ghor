import { View } from "react-native";
import Animated, { isSharedValue, useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { space, usePalette } from "@/theme";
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
  const p = usePalette();
  const fill = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, isSharedValue<number>(current) ? current.value : current)) * 100}%` }));
  return (
    <View
      accessible accessibilityRole="progressbar" accessibilityLabel={label}
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1} aria-valuetext={`Step ${index + 1} of ${total}`}
      style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}
    >
      <View style={{ flex: 1, flexDirection: "row", gap: total > 14 ? 2 : space.xs }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 8, borderRadius: 3, overflow: "hidden", backgroundColor: i < index ? p.primary : p.rimOff }}>
            {i === index && <Animated.View style={[{ height: "100%", backgroundColor: p.primary }, fill]} />}
          </View>
        ))}
      </View>
      {!hideCount && <Txt type="smallStrong" tabular>{`${index + 1} of ${total}`}</Txt>}
    </View>
  );
}
