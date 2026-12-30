import { View } from "react-native";

import { Paint } from "@/look/Paint";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Icon } from "./Icon";
import { Press } from "./Press";
import { useControlFill } from "./tone";
import { Txt } from "./Txt";

export type ChipProps = { label: string; selected: boolean; onPress: () => void };

/** One of several answers that can be true together. Put them in a <ChipSet>. */
export function Chip({ label, selected, onPress }: ChipProps) {
  const p = usePalette();
  const fill = p[useControlFill()];
  return (
    <Press
      haptic="select" onPress={onPress} accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={selected}
      style={{ minHeight: size.touch, maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: space.sm, ...corner(radius.touch), backgroundColor: selected ? p.chosen : fill, overflow: "hidden", paddingHorizontal: space.lg, paddingVertical: space.sm }}
    >
      {selected && <Paint kind="chosen" radius={radius.touch} />}
      {/* The box keeps its place, so ticking one chip never moves the others. */}
      <View style={{ width: 20, height: 20, ...corner(radius.check), borderWidth: 2, borderColor: selected ? p.onChosen : p.muted, backgroundColor: selected ? p.onChosen : "transparent", alignItems: "center", justifyContent: "center" }}>
        {selected && <Icon name="check" fixed size={16} color="chosen" />}
      </View>
      <View style={{ flexShrink: 1 }}>
        {/* Bold words are wider, so their room is kept from the start. */}
        <Txt type="strong" aria-hidden style={{ height: 0, opacity: 0 }}>{label}</Txt>
        <Txt type={selected ? "strong" : "body"} color={selected ? "onChosen" : "ink"}>{label}</Txt>
      </View>
    </Press>
  );
}

export function ChipSet({ label, children }: { label: string; children: React.ReactNode }) {
  return <View accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>{children}</View>;
}
