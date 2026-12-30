import { useColorScheme } from "react-native";
import { palettes, type Palette } from "./tokens";

export * from "./tokens";

/** The colours for the phone's current light or dark setting. */
export function usePalette(): Palette {
  return useColorScheme() === "dark" ? palettes.dark : palettes.light;
}
