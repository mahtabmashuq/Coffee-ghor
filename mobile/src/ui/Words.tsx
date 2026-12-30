import { View } from "react-native";

import { size, space } from "@/theme";
import { Press } from "./Press";
import type { SegmentedProps } from "./Segmented";
import { Txt } from "./Txt";

/** One choice out of a few, said in big words with nothing around them: Hot, Cold, Frappes. The words that are not chosen are quiet. For a choice inside a form use Segmented. */
export function Words<T extends string>({ label, options, value, onChange }: Omit<SegmentedProps<T>, "hideLabel" | "fit">) {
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
          </Press>
        );
      })}
    </View>
  );
}
