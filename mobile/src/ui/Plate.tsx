import { useEffect, useState, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, isSharedValue, useAnimatedProps, useDerivedValue, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { motion, radius, size, space, usePalette } from "@/theme";
import { OnSurface } from "./Surface";

const Line = Animated.createAnimatedComponent(Path);

export type Amount = number | SharedValue<number>;
export type PlateProps = {
  children: ReactNode;
  /** How much of the rim is filled, 0 to 1. A number eases to its new value; a shared value is followed exactly. */
  progress: Amount;
  /** The newest part of `progress`, 0 to 1, drawn in marigold at the leading end. Take it to 0 to let it settle to blue. */
  earned?: Amount;
  style?: StyleProp<ViewStyle>;
};

/** The middle line of the rim: from the top left, clockwise. Its length is worked out, not measured. */
function rimPath(w: number, h: number): { d: string; length: number } {
  const i = size.rim / 2, r = radius.plate - i, x = w - i, y = h - i;
  const d = `M${i + r} ${i}H${x - r}A${r} ${r} 0 0 1 ${x} ${i + r}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H${i + r}A${r} ${r} 0 0 1 ${i} ${y - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
  return { d, length: 2 * (x - i - 2 * r) + 2 * (y - i - 2 * r) + 2 * Math.PI * r };
}

/** A number becomes a shared value that eases to each new number; a shared value passes straight through. */
function useAmount(amount: Amount): SharedValue<number> {
  const reduced = useReducedMotion();
  const live = isSharedValue<number>(amount);
  const target = live ? 0 : amount;
  const own = useSharedValue(target);
  useEffect(() => {
    if (!live) own.value = reduced ? target : withTiming(target, { duration: motion.arrive, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  }, [live, target, reduced, own]);
  return live ? amount : own;
}

/**
 * The enamel plate: the timer or XP, and at most one on a screen. The rim is the drawing of a number,
 * so the children must say that number in words. Screen readers get the words and not the rim.
 */
export function Plate({ children, progress, earned = 0, style }: PlateProps) {
  const p = usePalette();
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const all = useAmount(progress);
  const fresh = useAmount(earned);
  const rim = box && rimPath(box.w, box.h);
  const length = rim?.length ?? 0;
  const top = useDerivedValue(() => Math.min(1, Math.max(0, all.value)));
  const settled = useDerivedValue(() => Math.max(0, top.value - Math.max(0, fresh.value)));
  const gold = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - top.value) }));
  const blue = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - settled.value) }));
  return (
    <OnSurface value>
      <View
        onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setBox((b) => (b && b.w === w && b.h === h ? b : { w, h })); }}
        style={[{ backgroundColor: p.surface, borderRadius: radius.plate, borderWidth: size.rim, borderColor: p.rimOff, padding: space.md }, style]}
      >
        {rim && box && (
          // Absolute children start inside the border, so step back out over it.
          <View aria-hidden pointerEvents="none" style={{ position: "absolute", left: -size.rim, top: -size.rim, width: box.w, height: box.h }}>
            <Svg width={box.w} height={box.h} fill="none" strokeWidth={size.rim}>
              <Line d={rim.d} stroke={p.reward} strokeDasharray={[length, length]} animatedProps={gold} />
              <Line d={rim.d} stroke={p.primary} strokeDasharray={[length, length]} animatedProps={blue} />
            </Svg>
          </View>
        )}
        {children}
      </View>
    </OnSurface>
  );
}
