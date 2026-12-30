import { View, type StyleProp, type ViewStyle } from "react-native";

import type { Recipe } from "@/core/index.ts";
import { Cup, type RimState } from "@/drinks";
import { usePalette } from "@/theme";

/** One drink on a short piece of shelf, for a card or a list row. Fills the height it is given. */
export function Nook({ recipe, rim, size, width, style }: { recipe: Recipe; rim: RimState; size: number; width: number; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <View style={[{ width, alignSelf: "stretch", minHeight: size + 12, backgroundColor: p.wall, alignItems: "center", justifyContent: "flex-end" }, style]}>
      <Cup recipe={recipe} rim={rim} size={size} />
      <Board />
    </View>
  );
}

export function Board() {
  const p = usePalette();
  return <View style={{ alignSelf: "stretch", height: 12, backgroundColor: p.counter, borderBottomWidth: 4, borderBottomColor: p.counterEdge }} />;
}
