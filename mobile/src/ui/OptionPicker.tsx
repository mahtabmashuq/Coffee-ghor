import { useState } from "react";
import { View } from "react-native";

import { Paint } from "@/look/Paint";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Press } from "./Press";
import { useControlFill } from "./tone";
import { useTextScale } from "./textScale";
import { Txt } from "./Txt";

export type PickerOption<T extends string | number> = {
  value: T;
  /** The big part, usually a number: "6". */
  label: string;
  /** Small words under it: "300 ml". */
  note?: string;
  /** Said instead of label and note: "6 cup pot, 300 ml". */
  accessibilityLabel?: string;
};
export type OptionPickerProps<T extends string | number> = {
  label: string;
  hideLabel?: boolean;
  options: readonly PickerOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

/** One choice out of many sizes, all visible at once: moka pots and pitchers. */
export function OptionPicker<T extends string | number>({ label, hideLabel, options, value, onChange }: OptionPickerProps<T>) {
  const p = usePalette();
  const fill = p[useControlFill()];
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const longest = Math.max(...options.map((o) => Math.max(o.label.length * 13 * Math.min(1.3, scale), (o.note?.length ?? 0) * 8.5 * scale)));
  const fits = Math.max(1, Math.floor((width + space.sm) / (Math.max(64, longest + space.sm * 2) + space.sm)));
  const most = Math.min(4, options.length, fits);
  const columns = most === 3 && options.length === 4 ? 2 : most; // two and two, not three and one
  const cell = width ? Math.floor((width - space.sm * (columns - 1)) / columns) : 0;
  return (
    <View style={{ gap: space.sm }}>
      {!hideLabel && <Txt type="strong">{label}</Txt>}
      <View
        accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}
      >
        {cell > 0 && options.map((o) => {
          const on = o.value === value;
          return (
            <Press
              key={String(o.value)} haptic={on ? "none" : "select"} onPress={() => { if (!on) onChange(o.value); }}
              accessibilityRole="radio" accessibilityLabel={o.accessibilityLabel ?? [o.label, o.note].filter(Boolean).join(", ")} aria-checked={on}
              style={{ width: cell, minHeight: size.row, ...corner(radius.tile), backgroundColor: on ? p.chosen : fill, overflow: "hidden", alignItems: "center", justifyContent: "center", padding: space.xs }}
            >
              {on && <Paint kind="chosen" radius={radius.tile} />}
              <Txt type="section" heading={false} maxFontSizeMultiplier={1.3} color={on ? "onChosen" : "ink"} align="center">{o.label}</Txt>
              {o.note && <Txt type="small" color={on ? "onChosen" : "muted"} align="center">{o.note}</Txt>}
            </Press>
          );
        })}
      </View>
    </View>
  );
}
