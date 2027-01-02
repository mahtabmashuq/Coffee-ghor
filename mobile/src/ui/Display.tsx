import { useState, type ComponentRef, type Ref } from "react";
import { Platform, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";

import { fit, fonts, size, tracking, usePalette, widthOf } from "@/theme";
import type { ColorToken } from "./Icon";
import { useTone } from "./tone";
import { useTextScale } from "./textScale";

/** Young Serif needs this much line, or iPhone cuts the top off a 5. */
const LINE = 1.2;
/**
 * Young Serif's own line is 1.412 times its size. In a lower one a browser and Android keep the letters in the middle, and an iPhone leaves them
 * at the top: 10 points too high in the largest numbers. This moves them back. It changes nothing around them.
 */
export const sink = (points: number, line: number): number => (Platform.OS === "ios" ? Math.max(0, (1.412 * points - line) / 2) : 0);

export type DisplayProps = {
  children: string;
  /** The largest it gets, in points. 60 for a drink's name, 50 for a page, 34 for a step. */
  max?: number;
  /** Below this it goes to two lines instead of getting smaller. */
  min?: number;
  /** 3 for a sentence, such as the title of a step. */
  lines?: number;
  color?: ColorToken;
  align?: "left" | "center";
  /** On by default. False when it is not the name of anything. */
  heading?: boolean;
  /** Said instead of the words. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  /** The whole of it, to move a screen reader there. */
  ref?: Ref<ComponentRef<typeof View>>;
};

const useWidth = () => {
  const window = useWindowDimensions();
  // Right for a page's own column, so the first frame has the right size. Anything narrower corrects itself.
  return useState(Math.min(window.width, size.maxWidth) - size.gutter * 2);
};

/** Big words that fill their width: as large as `max`, smaller for a long name or a narrow phone, never cut off and never breaking a word. */
export function Display({ children, max = 60, min, lines = 2, color = "ink", align = "left", heading = true, label, style, ref }: DisplayProps) {
  const p = usePalette(), tone = useTone(color);
  const scale = Math.min(1.3, useTextScale());
  const [width, setWidth] = useWidth();
  const f = fit(children, width, { max: max * scale, min: (min ?? max * 0.66) * scale, lines });
  return (
    <View
      ref={ref} accessible accessibilityRole={heading ? "header" : undefined} accessibilityLabel={label ?? children}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[{ alignSelf: "stretch" }, style]}
    >
      {f.lines.map((line, i) => (
        <Text
          key={i} numberOfLines={1} allowFontScaling={false} aria-hidden accessible={false}
          style={{
            fontFamily: fonts.display, fontSize: f.size, lineHeight: Math.round(f.size * LINE), letterSpacing: f.size * tracking(f.size), color: p[tone], textAlign: align, includeFontPadding: false, fontVariant: ["lining-nums"],
            // Lines of big type belong together. The room above stays, or the tops would be cut.
            marginTop: i ? -Math.round(f.size * 0.16) : 0,
            transform: [{ translateY: sink(f.size, Math.round(f.size * LINE)) }],
          }}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

export type FigureProps = {
  /** "2:49", "+75". Figures of one width, so nothing moves while it counts. */
  children: string;
  max?: number;
  /** The room there is, when something stands beside it. Without it, the whole width of the parent. */
  width?: number;
  /** The longest it will ever be: the size is chosen once for "10:00" and then holds. */
  longest?: string;
  color?: ColorToken;
  style?: StyleProp<ViewStyle>;
};

/** The timer and XP: one line of figures, read from a metre away. Say what it means on the parent; the figures themselves are not read out. */
export function Figure({ children, max = 112, width: room, longest = children, color = "ink", style }: FigureProps) {
  const p = usePalette(), tone = useTone(color);
  const scale = Math.min(1.3, useTextScale());
  const [width, setWidth] = useWidth();
  const points = figureSize(longest, room ?? width, max * scale);
  return (
    <View aria-hidden pointerEvents="none" onLayout={room === undefined ? (e) => setWidth(e.nativeEvent.layout.width) : undefined} style={[room === undefined ? { alignSelf: "stretch" } : { flexShrink: 0 }, style]}>
      <Text numberOfLines={1} allowFontScaling={false} style={{ fontFamily: fonts.display, fontSize: points, lineHeight: Math.round(points * LINE), letterSpacing: points * tracking(points), color: p[tone], includeFontPadding: false, fontVariant: ["lining-nums", "tabular-nums"], transform: [{ translateX: -points * 0.03 }, { translateY: sink(points, Math.round(points * LINE)) }] }}>
        {children}
      </Text>
    </View>
  );
}
/** The size <Figure> would choose, for a layout that has to know. */
export const figureSize = (text: string, width: number, max = 112): number => fit(text, width, { max, lines: 1 }).size;
export { widthOf };
