import { useColorScheme } from "react-native";

import { useAccess } from "@/lib/access";
import { palettes, strongPalettes, type Palette } from "./tokens";

export * from "./motion";
export * from "./shape";
export * from "./tokens";

/** The colours for the phone's current light or dark setting, and stronger ones when it asks for more contrast. */
export function usePalette(): Palette {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  return (useAccess().contrast ? strongPalettes : palettes)[mode];
}
