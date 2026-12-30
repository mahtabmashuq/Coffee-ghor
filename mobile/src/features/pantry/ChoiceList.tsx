import { View } from "react-native";

import { corner, radius, space, usePalette } from "@/theme";
import { Icon, Press, Txt, useTextScale, type IconName } from "@/ui";

export type Choice<T extends string> = { value: T; icon: IconName; title: string; note: string };

/** One answer to one question, each big enough to hit without looking. */
export function ChoiceList<T extends string>({ label, choices, value, onChange }: { label: string; choices: Choice<T>[]; value: T; onChange: (value: T) => void }) {
  const p = usePalette();
  const large = useTextScale() >= 1.5;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: space.sm }}>
      {choices.map((c) => {
        const on = c.value === value;
        return (
          <Press
            key={c.value} haptic={on ? "none" : "select"} onPress={() => onChange(c.value)}
            accessibilityRole="radio" accessibilityLabel={`${c.title}, ${c.note}`} aria-checked={on}
            style={{ minHeight: 76, flexDirection: "row", alignItems: "center", gap: space.lg, ...corner(radius.group), backgroundColor: on ? p.chosen : p.surface, borderWidth: 2, borderColor: on ? p.primary : "transparent", overflow: "hidden", paddingHorizontal: space.lg, paddingVertical: space.md }}
          >
            {!large && <Icon name={c.icon} size={32} color={on ? "onChosen" : "ink"} />}
            <View style={{ flex: 1 }}>
              <Txt type="button" color={on ? "onChosen" : "ink"}>{c.title}</Txt>
              <Txt type="small" color="muted">{c.note}</Txt>
            </View>
            {/* The space stays when it is empty, so the words never move. */}
            <View style={{ minWidth: 24 }}>{on && <Icon name="check" color="primary" />}</View>
          </Press>
        );
      })}
    </View>
  );
}
