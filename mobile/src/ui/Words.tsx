import { View } from "react-native";

import { corner, size, space, usePalette } from "@/theme";
import { Press } from "./Press";
import type { SegmentedProps } from "./Segmented";
import { Txt } from "./Txt";

/** One choice out of a few, said in big words with nothing around them: Hot, Cold, Frappes. The chosen one has a line under it, the others are quiet. For a choice inside a form use Segmented. */
export function Words<T extends string>({ label, options, value, onChange }: Omit<SegmentedProps<T>, "hideLabel" | "fit">) {
  const p = usePalette();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.xl }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Press
            key={o.value} feedback={on ? "none" : "dim"} haptic={on ? "none" : "select"} onPress={() => { if (!on) onChange(o.value); }}
            accessibilityRole="radio" accessibilityLabel={o.accessibilityLabel ?? o.label} aria-checked={on}
            style={{ minHeight: size.touch, minWidth: size.touch, justifyContent: "center" }}
          >
            <Txt type="section" heading={false} color={on ? "ink" : "dim"}>{o.label}</Txt>
            {/* Colour alone would not do, least of all with more contrast. It lies inside the 48 points, so nothing moves. */}
            {on && <View aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 2, height: 3, ...corner(2), backgroundColor: p.accent }} />}
          </Press>
        );
      })}
    </View>
  );
}
