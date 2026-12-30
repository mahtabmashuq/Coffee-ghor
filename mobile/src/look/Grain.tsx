import { Image, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useLook } from "./state";
import { tiles } from "./tiles.gen";

/**
 * A picture that repeats, three of its pixels to a point, over whatever it is in. Its parent has to clip it.
 * A browser counts a pixel as a point, so there the tile is drawn three times as large and shrunk.
 */
export function Tile({ source, style }: { source: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden" }, style]}>
      <Image
        source={source} resizeMode="repeat" fadeDuration={0} accessible={false}
        style={Platform.OS === "web" ? { position: "absolute", left: 0, top: 0, width: "300%", height: "300%", transform: [{ scale: 1 / 3 }], transformOrigin: "0 0" } : { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}
      />
    </View>
  );
}

/**
 * Film grain. "page" lies behind the words on a flat page: <Screen> already does it. "surface" is stronger, for something painted, such as a button.
 * Never put it on a picture: those have their own.
 */
export function Grain({ kind = "page", style }: { kind?: "page" | "surface"; style?: StyleProp<ViewStyle> }) {
  const look = useLook();
  return <Tile source={kind === "page" ? tiles[`${look.id}-grain`] : tiles.noise} style={style} />;
}
