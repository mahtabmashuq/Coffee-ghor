import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { fonts, usePalette } from "@/theme";
import { useTone, type ColorToken } from "@/ui/tone";
import { Mark } from "./Mark";

type Props = {
  /** Size of the letters in points. The mark follows it. */
  size?: number;
  /** Sets ঘর next to the mark instead of Coffee Ghor. Screen readers hear "Coffee Ghor" either way. */
  bangla?: boolean;
  /** Mark and letters are one colour, and the door is lit. Defaults to `ink`, which is cream inside <On ground="art">. */
  color?: ColorToken;
  /** Marks it as the screen's heading. */
  heading?: boolean;
};

// Titles stop growing at 1.3x, and the mark has to stop with them.
const MAX_SCALE = 1.3;

export function Wordmark({ size = 22, bangla = false, color = "ink", heading = false }: Props) {
  const p = usePalette(), tone = useTone(color);
  const { fontScale } = useWindowDimensions();
  const drawn = size * Math.min(fontScale, MAX_SCALE);
  const markSize = Math.round(drawn * (bangla ? 1.5 : 1.44));
  return (
    <View
      style={[styles.row, { gap: Math.round(drawn * 0.36) }]}
      accessible
      accessibilityRole={heading ? "header" : "text"}
      accessibilityLabel="Coffee Ghor"
    >
      <Mark size={markSize} color={color} />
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
          color: p[tone],
          flexShrink: 1,
        }}
      >
        {bangla ? "ঘর" : "Coffee Ghor"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center" } });
