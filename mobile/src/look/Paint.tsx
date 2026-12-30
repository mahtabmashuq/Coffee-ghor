import { Platform, StyleSheet, View } from "react-native";

import { corner, usePalette } from "@/theme";
import { Grain } from "./Grain";

/** The painted face of a solid control: light from above and a grain you can feel. It lies under everything else in its parent, which sets the same corner. */
export function Paint({ kind = "primary", radius }: { kind?: "primary" | "chosen"; radius: number }) {
  const p = usePalette();
  const [top, low, much] = kind === "primary" ? [p.primaryTop, p.primaryLow, 1] : [p.chosenTop, p.chosen, 0.9];
  return (
    // A browser paints anything positioned over a plain svg, so being first does not put it behind an icon there.
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, corner(radius), { overflow: "hidden", backgroundColor: low, backgroundImage: `linear-gradient(to bottom, ${top}, ${low})` }, Platform.OS === "web" && { zIndex: -1 }]}>
      <Grain kind="surface" style={{ opacity: much }} />
    </View>
  );
}
