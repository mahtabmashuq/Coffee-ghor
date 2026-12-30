import { View } from "react-native";

import { radius, size, space, usePalette } from "@/theme";
import { Icon } from "./Icon";
import { Press } from "./Press";
import { useControlFill } from "./Surface";
import { Txt } from "./Txt";

export type ChipProps = { label: string; selected: boolean; onPress: () => void };

/** One of several answers that can be true together. Put them in a <ChipSet>. */
export function Chip({ label, selected, onPress }: ChipProps) {
  const p = usePalette();
  const fill = p[useControlFill()];
  return (
    <Press
      haptic="select" onPress={onPress} accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={selected}
      style={{ minHeight: size.touch, maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: space.sm, borderRadius: radius.control, backgroundColor: selected ? p.primary : fill, paddingHorizontal: space.md, paddingVertical: space.sm }}
    >
      {/* The box keeps its place, so ticking one chip never moves the others. */}
      <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: selected ? p.onPrimary : p.muted, alignItems: "center", justifyContent: "center" }}>
        {selected && <Icon name="check" fixed size={16} color="onPrimary" />}
      </View>
      <Txt color={selected ? "onPrimary" : "ink"} style={{ flexShrink: 1 }}>{label}</Txt>
    </Press>
  );
}

export function ChipSet({ label, children }: { label: string; children: React.ReactNode }) {
  return <View accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>{children}</View>;
}
