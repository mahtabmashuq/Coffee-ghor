import { useEffect, useState, type ReactNode } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { isSharedValue, useAnimatedProps, useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { useStill } from "@/lib/access";
import { corner, ease, motion, radius, size, space, usePalette } from "@/theme";
import { ROOM, rimPath } from "./rim.ts";
import { OnSurface } from "./Surface";

const Line = Animated.createAnimatedComponent(Path);

/** How many places the rim can stop at, all the way round. */
const STEPS = 1200;

export type Amount = number | SharedValue<number>;
export type PlateProps = {
  children: ReactNode;
  /** How much of the rim is filled, 0 to 1. A number eases to its new value; a shared value is followed exactly. */
  progress: Amount;
  /** The newest part of `progress`, 0 to 1, drawn in gold at the leading end. Take it to 0 to let it settle to brown. */
  earned?: Amount;
  /** Layout inside the rim. */
  style?: StyleProp<ViewStyle>;
  /** What it throws on the wood behind it, for the timer. A plate on paper has none. */
  boxShadow?: string;
};

/** Bare enamel between the brown and the gold, so the two never run into each other. */
const GAP = 4;

/** A number becomes a shared value that eases to each new number; a shared value passes straight through. */
function useAmount(amount: Amount): SharedValue<number> {
  const reduced = useStill();
  const live = isSharedValue<number>(amount);
  const target = live ? 0 : amount;
  const own = useSharedValue(target);
  useEffect(() => {
    if (!live) own.value = reduced ? target : ease(target, motion.arrive);
  }, [live, target, reduced, own]);
  return live ? amount : own;
}

/**
 * The enamel plate: the timer or XP, and at most one on a screen. The rim is the drawing of a number,
 * so the children must say that number in words. Screen readers get the words and not the rim.
 */
export function Plate({ children, progress, earned = 0, style, boxShadow }: PlateProps) {
  const p = usePalette();
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const all = useAmount(progress);
  const fresh = useAmount(earned);
  const R = Math.min(radius.plate, box ? box.h / ROOM : radius.plate);
  const rim = box && rimPath(box.w, box.h, R, size.rim, Platform.OS === "ios");
  const length = rim?.length ?? 0;
  // In steps of about three quarters of a point. Without them a five minute timer redraws the whole rim on every frame to move it by a hair.
  const top = useDerivedValue(() => Math.round(Math.min(1, Math.max(0, all.value)) * STEPS) / STEPS);
  const settled = useDerivedValue(() => Math.round(Math.max(0, top.value - Math.max(0, fresh.value)) * STEPS) / STEPS);
  const gold = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - top.value) }));
  const bare = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - settled.value) }));
  const main = useAnimatedProps(() => ({ strokeDashoffset: length - Math.max(0, settled.value * length - (top.value > settled.value ? GAP : 0)) }));
  return (
    <OnSurface value>
      {/* Two plain fills, one inside the other. A border would be drawn with round corners while the fill has continuous ones. */}
      <View
        onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setBox((b) => (b && b.w === w && b.h === h ? b : { w, h })); }}
        style={{ ...corner(R), padding: size.rim, backgroundColor: p.rimTrack, boxShadow }}
      >
        <View style={[{ ...corner(R - size.rim), overflow: "hidden", backgroundColor: p.surface, padding: space.md }, style]}>{children}</View>
        {rim && box && (
          <View aria-hidden pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h }}>
            <Svg width={box.w} height={box.h} fill="none" strokeWidth={size.rim}>
              <Line d={rim.d} stroke={p.reward} strokeDasharray={[length, length]} animatedProps={gold} />
              <Line d={rim.d} stroke={p.surface} strokeDasharray={[length, length]} animatedProps={bare} />
              <Line d={rim.d} stroke={p.primary} strokeDasharray={[length, length]} animatedProps={main} />
            </Svg>
          </View>
        )}
      </View>
    </OnSurface>
  );
}
