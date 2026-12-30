import { View } from "react-native";

import { size } from "@/theme";
import { Icon } from "./Icon";
import { Press } from "./Press";

export type StarsProps = {
  /** 0 when nothing is chosen yet. */
  value: number;
  onChange: (stars: number) => void;
  /** Whose cup: "Person 1 of 3: how was your cup?" */
  label: string;
};

/** Five labelled buttons, so every star can be reached by touch, by VoiceOver and by a switch. */
export function Stars({ value, onChange, label }: StarsProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", justifyContent: "space-between", maxWidth: 400 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Press
          key={n} haptic="select" onPress={() => onChange(n)}
          accessibilityRole="radio" accessibilityLabel={n === 1 ? "1 star" : `${n} stars`} aria-checked={value === n}
          style={{ flex: 1, maxWidth: 72, minWidth: size.touch, height: 60, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="star" fixed size={44} color={n <= value ? "ink" : "muted"} fill={n <= value ? "reward" : undefined} />
        </Press>
      ))}
    </View>
  );
}
