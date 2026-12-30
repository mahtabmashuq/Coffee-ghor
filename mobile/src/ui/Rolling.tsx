import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { motion, out } from "@/theme";
import { Txt, type TxtProps } from "./Txt";

/** A number whose changed figures roll: up when it grows, down when it shrinks. The words around it are said by the parent. */
export function Rolling({ text, value, ...txt }: Omit<TxtProps, "children" | "style"> & { text: string; value: number }) {
  const reduced = useStill();
  const before = useRef({ text, value, way: 0 });
  if (before.current.text !== text) before.current = { text, value, way: value >= before.current.value ? 1 : -1 };
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);
  const enter = reduced || !mounted.current ? undefined
    : FadeInDown.duration(motion.change).easing(out).withInitialValues({ opacity: 0, transform: [{ translateY: before.current.way * 12 }] });
  const chars = [...text];
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", justifyContent: "center" }}>
      {chars.map((ch, i) => {
        const at = chars.length - i;
        return (
          <View key={at}>
            <Animated.View key={ch} entering={enter}><Txt {...txt} tabular>{ch}</Txt></Animated.View>
          </View>
        );
      })}
    </View>
  );
}
