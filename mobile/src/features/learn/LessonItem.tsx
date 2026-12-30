import { useEffect, type ComponentRef, type Ref } from "react";
import { View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import type { Lesson } from "@/core/index.ts";
import { motion, space } from "@/theme";
import { Button, Icon, Press, RichText, Tag, Txt } from "@/ui";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";

type Props = {
  lesson: Lesson;
  learned: boolean;
  open: boolean;
  onToggle: () => void;
  onLearned: () => void;
  /** Where to go once this one is learned. */
  after: { label: string; go: () => void } | null;
  /** The whole item, so the page can scroll to it. */
  ref?: Ref<ComponentRef<typeof View>>;
};

export function LessonItem({ lesson, learned, open, onToggle, onLearned, after, ref }: Props) {
  const reduced = useReducedMotion();
  const guard = useDoubleTapGuard(learned);
  const turn = useSharedValue(open ? 90 : 0);
  useEffect(() => { turn.value = reduced ? (open ? 90 : 0) : withTiming(open ? 90 : 0, { duration: motion.change }); }, [open, reduced, turn]);
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <View ref={ref} collapsable={false}>
      <Press
        onPress={onToggle} haptic="select" aria-expanded={open} accessibilityLabel={learned ? `${lesson.t}, learned` : lesson.t}
        style={{ minHeight: 60, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}
      >
        <View style={{ flex: 1 }}>
          <Txt type="strong">{lesson.t}</Txt>
          {learned && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs, marginLeft: -3 }}>
              <Icon name="check" size={18} color="ok" />
              <Txt type="smallStrong" color="ok">Learned</Txt>
            </View>
          )}
        </View>
        <Animated.View style={arrow}><Icon name="next" size={20} color="muted" /></Animated.View>
      </Press>
      {open && (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(motion.change)} style={{ paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.md }}>
          {lesson.body.map((b, i) => (b.type === "p"
            ? <RichText key={i} segments={b.segments} />
            : (
              <View key={i} style={{ gap: space.sm }}>
                {b.items.map((item, k) => (
                  <View key={k} style={{ flexDirection: "row", gap: space.sm }}>
                    <Txt aria-hidden color="muted">{"\u2022"}</Txt>
                    <View style={{ flex: 1 }}><RichText segments={item} /></View>
                  </View>
                ))}
              </View>
            )))}
          {!learned ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.md, paddingTop: space.xs }}>
              <Button label="Got it" icon="check" onPress={onLearned} accessibilityLabel="Got it, plus 5 XP" style={{ flexGrow: 1 }} />
              <Tag style={{ alignSelf: "center" }}>+5 XP</Tag>
            </View>
          ) : after && (
            <View style={{ paddingTop: space.xs }}><Button kind="soft" label={after.label} iconAfter="next" onPress={guard(after.go)} /></View>
          )}
        </Animated.View>
      )}
    </View>
  );
}
