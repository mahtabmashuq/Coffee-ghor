import { View } from "react-native";

import { corner, radius, size, space, usePalette } from "@/theme";
import { Hairline, Icon, Press, Txt } from "@/ui";

export type Answer<T extends string> = { value: T; title: string; note: string };

/** One answer to one question, on the page like any other list, with a tick you can see from across the table. */
export function Choice<T extends string>({ label, answers, value, onChange }: { label: string; answers: readonly Answer<T>[]; value: T; onChange: (value: T) => void }) {
  const p = usePalette();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {answers.map((a, i) => {
        const on = a.value === value;
        return (
          <View key={a.value}>
            {i > 0 && <Hairline />}
            <Press
              feedback="row" haptic={on ? "none" : "select"} onPress={() => { if (!on) onChange(a.value); }}
              accessibilityRole="radio" accessibilityLabel={`${a.title}, ${a.note}`} aria-checked={on}
              style={{ minHeight: size.row, flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.md }}
            >
              <View style={{ flex: 1 }}>
                <Txt type="row">{a.title}</Txt>
                <Txt type="small" color="muted">{a.note}</Txt>
              </View>
              <View style={{ width: 32, height: 32, ...corner(radius.switch), alignItems: "center", justifyContent: "center", backgroundColor: on ? p.primary : undefined, borderWidth: on ? 0 : 2, borderColor: p.rimOff, overflow: "hidden" }}>
                {on && <Icon name="check" size={20} fixed color="onPrimary" />}
              </View>
            </Press>
          </View>
        );
      })}
    </View>
  );
}
