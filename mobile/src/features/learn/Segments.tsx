import { View } from "react-native";

import { corner, radius, size, space, usePalette } from "@/theme";

/** A topic as a line in pieces: one for each lesson, a gap, one for each question of the quiz. Lit from the left. The words beside it say the same. */
export function Segments({ parts, height = size.bar }: { parts: { done: number; total: number }[]; height?: number }) {
  const p = usePalette();
  return (
    <View aria-hidden pointerEvents="none" style={{ flexDirection: "row", gap: space.md, alignSelf: "stretch" }}>
      {parts.map((part, i) => (
        <View key={i} style={{ flex: part.total, flexDirection: "row", gap: space.hair }}>
          {Array.from({ length: part.total }, (_, k) => <View key={k} style={{ flex: 1, height, ...corner(radius.bar), backgroundColor: k < part.done ? p.accent : p.rimTrack }} />)}
        </View>
      ))}
    </View>
  );
}
