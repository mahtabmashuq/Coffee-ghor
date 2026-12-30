import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { fonts, usePalette } from "@/theme";
import { Mark } from "./Mark";

type Props = {
  /** Size of the letters in points. The mark follows it. */
  size?: number;
  /** Sets ঘর next to the mark instead of Coffee Ghor. Screen readers hear "Coffee Ghor" either way. */
  bangla?: boolean;
  /** Draws mark and letters in one colour. Leave it out for the painted mark with `ink` letters. */
  color?: string;
  /** Marks it as the screen's heading. */
  heading?: boolean;
};

// Titles stop growing at 1.3x, and the mark has to stop with them.
const MAX_SCALE = 1.3;

export function Wordmark({ size = 22, bangla = false, color, heading = false }: Props) {
  const p = usePalette();
  const { fontScale } = useWindowDimensions();
  const drawn = size * Math.min(fontScale, MAX_SCALE);
  const markSize = Math.round(drawn * (bangla ? 1.5 : 1.36));
  return (
    <View
      style={[styles.row, { gap: Math.round(drawn * 0.36) }]}
      accessible
      accessibilityRole={heading ? "header" : "text"}
      accessibilityLabel="Coffee Ghor"
    >
      <Mark size={markSize} variant={color ? "mono" : undefined} color={color} />
      <Text
        maxFontSizeMultiplier={MAX_SCALE}
        numberOfLines={1}
        accessibilityLanguage={bangla ? "bn" : "en"}
        // ঘর has a dot below the letters, so it needs a taller line or Android cuts it off.
        style={{
          fontFamily: bangla ? fonts.bangla : fonts.display,
          fontSize: size,
          lineHeight: Math.round(size * (bangla ? 1.5 : 1.25)),
          letterSpacing: !bangla && size > 60 ? size * -0.007 : 0,
          color: color ?? p.ink,
          flexShrink: 1,
        }}
      >
        {bangla ? "ঘর" : "Coffee Ghor"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center" } });
