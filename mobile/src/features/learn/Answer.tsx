import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { corner, radius, space, spring, usePalette } from "@/theme";
import { Icon, Press, Txt } from "@/ui";

export type AnswerState = "open" | "right" | "wrong" | "other";
const SAYS = { right: "Right answer", wrong: "Your answer" } as const;

/** One option. Right and wrong are told by an icon, words and colour together. Every state is equally high, so nothing moves under your finger. */
export function Answer({ text, state, picked, onPress }: { text: string; state: AnswerState; picked: boolean; onPress: () => void }) {
  const p = usePalette(), still = useStill();
  const marked = state === "right" || state === "wrong", tone = state === "right" ? "ok" : "bad";
  const shake = useSharedValue(0), pop = useSharedValue(1);
  useEffect(() => {
    if (still || !marked) return;
    const by = (x: number) => withTiming(x, { duration: 60 });
    if (state === "wrong") shake.value = withSequence(by(-6), by(6), by(-3), by(0));
    else { pop.value = 0.6; pop.value = withSpring(1, spring.settle); }
  }, [state, marked, still, shake, pop]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  return (
    <Animated.View style={move}>
      <Press
        onPress={onPress} disabled={state !== "open"} haptic="none" accessibilityRole="radio" aria-checked={picked}
        accessibilityLabel={marked ? `${text}, ${SAYS[state].toLowerCase()}` : text}
        style={{
          minHeight: 72, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg + space.xs, paddingVertical: space.sm,
          ...corner(radius.group), backgroundColor: state === "right" ? p.okSoft : state === "wrong" ? p.badSoft : state === "open" ? p.soft : "transparent",
        }}
      >
        <View style={{ flex: 1 }}>
          <Txt type={state === "other" ? "body" : "strong"} color={state === "other" ? "muted" : "ink"}>{text}</Txt>
          {marked && <Txt type="smallStrong" color={tone}>{SAYS[state]}</Txt>}
        </View>
        {/* Its place is kept in every state, so the text never wraps anew. */}
        <Animated.View style={[{ width: 28 }, mark]}>{marked && <Icon name={state === "right" ? "check" : "x"} size={28} color={tone} />}</Animated.View>
      </Press>
    </Animated.View>
  );
}
