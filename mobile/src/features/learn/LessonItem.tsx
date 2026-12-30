import { useEffect, type ComponentRef, type Ref } from "react";
import { Platform, View } from "react-native";
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, useSharedValue } from "react-native-reanimated";

import type { Lesson } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { ease, motion, out, size, space } from "@/theme";
import { Button, Icon, Press, RichText, Tag, Txt } from "@/ui";

/** The lessons under one that opens make room instead of jumping. A browser stretches words while it does this, so there they jump. */
export const makeRoom = Platform.OS === "web" ? undefined : LinearTransition.duration(260).easing(out);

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
  const still = useStill();
  const guard = useDoubleTapGuard(learned);
  const turn = useSharedValue(open ? 90 : 0);
  useEffect(() => { turn.value = still ? (open ? 90 : 0) : ease(open ? 90 : 0); }, [open, still, turn]);
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <View ref={ref} collapsable={false}>
      <Press
        onPress={onToggle} feedback="row" haptic="none" aria-expanded={open} accessibilityLabel={learned ? `${lesson.t}, learned` : lesson.t}
        style={{ minHeight: size.row, flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md }}
      >
        <View style={{ flex: 1 }}><Txt type="section" heading={false}>{lesson.t}</Txt></View>
        {learned && <Icon name="check" color="ok" />}
        <Animated.View style={arrow}><Icon name="next" size={20} color="muted" /></Animated.View>
      </Press>
      {open && (
        <Animated.View entering={still ? undefined : FadeIn.duration(motion.change)} style={{ paddingBottom: space.xl, gap: space.md }}>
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
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.lg, paddingTop: space.sm }}>
            {!learned ? (
              <>
                <Button label="Got it" icon="check" onPress={onLearned} accessibilityLabel="Got it, plus 5 XP" />
                <Tag>+5 XP</Tag>
              </>
            ) : after && <Button kind="soft" label={after.label} iconAfter="next" onPress={guard(after.go)} />}
          </View>
        </Animated.View>
      )}
    </View>
  );
}
