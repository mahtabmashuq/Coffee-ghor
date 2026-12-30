import { View } from "react-native";

import type { DrinkId } from "@/core/index.ts";
import { CupArt, Grain, useLook } from "@/look";
import { corner, radius, size, usePalette } from "@/theme";

/** A drink at the head of a row: in its own small window in Ember, on a square of the dark shelf in Studio, where a cup cut out on cream would look pasted on. */
export function DrinkThumb({ drink, side = size.photo }: { drink: DrinkId; side?: number }) {
  const p = usePalette();
  if (useLook().shelf === "arch") return <View style={{ width: side, alignItems: "center" }}><CupArt drink={drink} width={Math.round(side * 0.8)} /></View>;
  return (
    <View aria-hidden pointerEvents="none" style={{ width: side, height: side, ...corner(radius.photo), overflow: "hidden", alignItems: "center", justifyContent: "flex-end", backgroundColor: p.primary, backgroundImage: `linear-gradient(to bottom, ${p.barLow}, ${p.primary} 72%)` }}>
      <Grain kind="surface" />
      <CupArt drink={drink} width={Math.round(side * 0.84)} />
    </View>
  );
}
