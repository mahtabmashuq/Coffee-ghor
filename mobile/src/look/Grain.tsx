import { Image, PixelRatio, Platform, StyleSheet, View, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";

import { useLook } from "./state";
import { tiles } from "./tiles.gen";

const whole = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } as const;

/** iPhone draws a tile three pixels to a point by itself. */
function box(source: number): ViewStyle {
  if (Platform.OS === "ios") return whole;
  // A browser counts a pixel as a point, and Android counts the pixels of its screen. So there it is drawn as large as it is, and then brought to size.
  const ratio = Platform.OS === "web" ? 1 : PixelRatio.get();
  const all: ViewStyle = { ...whole, width: `${300 / ratio}%`, height: `${300 / ratio}%`, transform: [{ scale: ratio / 3 }], transformOrigin: "0 0" };
  if (Platform.OS === "web") return all;
  // Android squeezes a tile that is larger than its view, so the view is at least one tile and the parent cuts it off.
  const tile = Image.resolveAssetSource(source);
  return tile ? { ...all, minWidth: (tile.width ?? 0) / ratio, minHeight: (tile.height ?? 0) / ratio } : all;
}

/** A picture that repeats, three of its pixels to a point, over whatever it is in. Its parent has to clip it. */
export function Tile({ source, style }: { source: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden" }, style]}>
      <Image source={source} resizeMode="repeat" fadeDuration={0} accessible={false} style={box(source) as ImageStyle} />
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
