import { useEffect, useRef, useState } from "react";
import { View, type LayoutRectangle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { motion, radius, size, space, usePalette } from "@/theme";
import { Press } from "./Press";
import { useControlFill } from "./Surface";
import { useTextScale } from "./textScale";
import { Txt } from "./Txt";

export type SegmentedOption<T extends string> = { value: T; label: string; accessibilityLabel?: string };
export type SegmentedProps<T extends string> = {
  /** Names the choice. Shown above it unless `hideLabel` is set. */
  label: string;
  hideLabel?: boolean;
  /** Only as wide as its words and always one row, for two or three short options in a header. */
  fit?: boolean;
  /** 2 to 5 options. */
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

const PAD = 4;

/** Most columns whose longest word still fits, skipping any that would leave one option alone on a row. */
function columnsFor(options: readonly { label: string }[], width: number, scale: number): number {
  const n = options.length;
  const longest = Math.max(...options.flatMap((o) => o.label.split(/[\s-]/)).map((w) => w.length));
  const need = longest * 10 * scale + 14;
  for (let c = n; c > 1; c--) if (width / c >= need && (n % c !== 1)) return c;
  return width / 2 >= need ? 2 : 1;
}

/** One choice out of a few. The chosen block slides, and rows wrap when the words need the room. */
export function Segmented<T extends string>({ label, hideLabel, fit, options, value, onChange }: SegmentedProps<T>) {
  const p = usePalette();
  const track = p[useControlFill()];
  const scale = useTextScale();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [boxes, setBoxes] = useState<Record<string, LayoutRectangle>>({});
  const placed = useRef(false);
  const x = useSharedValue(0), y = useSharedValue(0), w = useSharedValue(0), h = useSharedValue(0);

  const box = boxes[value];
  useEffect(() => {
    if (!box) return;
    // The first position is not a change, so it does not slide in from the corner.
    const to = (n: number) => (placed.current && !reduced ? withTiming(n, { duration: motion.change, easing: Easing.bezier(0.22, 1, 0.36, 1) }) : n);
    x.value = to(box.x); y.value = to(box.y); w.value = to(box.width); h.value = to(box.height);
    placed.current = true;
  }, [box, reduced, x, y, w, h]);
  const slide = useAnimatedStyle(() => ({ width: w.value, height: h.value, transform: [{ translateX: x.value }, { translateY: y.value }] }));

  const columns = width && !fit ? columnsFor(options, width - PAD * 2, scale) : options.length;
  return (
    <View style={{ gap: space.sm, alignSelf: fit ? "flex-start" : "stretch" }}>
      {!hideLabel && <Txt type="strong">{label}</Txt>}
      <View
        accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ backgroundColor: track, borderRadius: radius.control, padding: PAD }}
      >
        <View style={{ flexDirection: "row", flexWrap: fit ? "nowrap" : "wrap" }}>
          <Animated.View aria-hidden style={[{ position: "absolute", left: 0, top: 0, borderRadius: radius.control - PAD, backgroundColor: p.primary }, slide]} />
          {options.map((o) => {
            const on = o.value === value;
            return (
              <Press
                key={o.value} haptic={on ? "none" : "select"} onPress={() => { if (!on) onChange(o.value); }}
                accessibilityRole="radio" accessibilityLabel={o.accessibilityLabel ?? o.label} aria-checked={on}
                onLayout={(e) => { const r = e.nativeEvent.layout; setBoxes((b) => ({ ...b, [o.value]: r })); }}
                style={{ flexGrow: fit || columns === options.length ? 1 : 0, flexBasis: fit ? "auto" : columns === options.length ? `${Math.floor(100 / columns)}%` : `${Math.floor(10000 / columns) / 100}%`, minWidth: fit ? size.touch : 0, minHeight: size.touch, alignItems: "center", justifyContent: "center", paddingHorizontal: fit ? space.md : space.xs, paddingVertical: space.sm }}
              >
                <Txt type={on ? "strong" : "body"} color={on ? "onPrimary" : "ink"} align="center">{o.label}</Txt>
              </Press>
            );
          })}
        </View>
      </View>
    </View>
  );
}
