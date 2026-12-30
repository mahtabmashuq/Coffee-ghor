import { router, useFocusEffect } from "expo-router";
import { useCallback, useContext, useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Platform, StyleSheet, View, type Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import { buildSteps, recipeById, type DrinkId } from "@/core/index.ts";
import { alertWords, spoken, timerWords } from "@/features/cook/words";
import { useTimerProgress } from "@/features/cook/useTimerProgress";
import { useAccess, useStill } from "@/lib/access";
import { moveOnce } from "@/lib/nav";
import { openDrink } from "@/store/places";
import { act, useAppState } from "@/store/store";
import { corner, ease, motion, radius, size, space, usePalette } from "@/theme";
import { mmss, type RunningTimer } from "@/timer/clock";
import { showsTimer, useFreshTimer, useTimer } from "@/timer/TimerProvider";
import { Icon, InTabs, Press, Txt, useTextScale } from "@/ui";

/** iPhones from iOS 26 have a place above the tab bar for something that is going on: TimerAccessory. Elsewhere the timer is in the screen. */
export const TIMER_IN_BAR = Platform.OS === "ios" && !Platform.isPad && parseInt(String(Platform.Version), 10) >= 26;

/** Goes to the step a timer belongs to, with the people and options that pot was started with. */
export const openPot = (timer: RunningTimer): void => moveOnce(() => {
  const drink = timer.drink as DrinkId;
  act((s) => openDrink(s, drink, timer.step));
  router.push({ pathname: "/cook/[id]", params: { id: drink } });
});

/** The timer this screen has to show in its content, or null. On the tabs of an iPhone with iOS 26 the tab bar shows it. */
export function useLiveTimer(): RunningTimer | null {
  const timer = useFreshTimer(), inTabs = useContext(InTabs);
  return TIMER_IN_BAR && inTabs ? null : timer;
}

/**
 * The running timer, for the top of every screen that is not a recipe step: put it first and it takes care of itself.
 * It draws nothing when there is no timer. Its line fills as the time goes, and it turns espresso when the time is up.
 */
export function LiveTimer() {
  const timer = useLiveTimer();
  return timer && <Pot timer={timer} />;
}

function Pot({ timer }: { timer: RunningTimer }) {
  const p = usePalette();
  const large = useTextScale() >= 1.5;
  const { left, done, ringing } = useTimer();
  const S = useAppState();
  const { contrast } = useAccess();
  const w = timerWords(S.lang);
  const { name } = recipeById(timer.drink as DrinkId);
  const step = useMemo(() => buildSteps(S, recipeById(timer.drink as DrinkId))[timer.step]?.t, [S, timer.drink, timer.step]);
  const says = alertWords(name, step, undefined, S.lang);
  const title = done ? says.title : `${name} ${w.timer}`, note = done ? says.body : step;
  const text = done ? "onPrimary" : "ink", quiet = done ? "onPrimary" : "muted";

  // While this can be seen, the ringing needs no toast on top of it.
  const row = useRef<ComponentRef<typeof Pressable>>(null);
  useFocusEffect(useCallback(() => showsTimer(row), []));

  const gone = useTimerProgress(timer);
  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: `${(gone.value - 1) * 100}%` }] }));
  const time = <Txt type="title" color={text} heading={false} tabular>{mmss(left)}</Txt>;
  return (
    <Press
      ref={row} haptic="none" onPress={() => openPot(timer)}
      accessibilityLabel={done ? `${title}. ${note}` : [title, `${spoken(left, S.lang)} ${w.left}`, note].filter(Boolean).join(", ")} accessibilityHint="Opens that step"
      style={{ ...corner(radius.group), overflow: "hidden", minHeight: size.button + space.sm, justifyContent: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: p.surface, ...(contrast && { borderWidth: 1, borderColor: p.muted }) }}
    >
      {done && <Up glow={ringing} />}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        {!large && <Icon name="clock" color={text} />}
        <View style={{ flex: 1, gap: space.hair }}>
          <Txt type={done ? "section" : "strong"} heading={false} color={text}>{title}</Txt>
          {!!note && <Txt type="small" color={quiet}>{note}</Txt>}
          {large && !done && time}
        </View>
        {!large && !done && time}
        <Icon name="next" size={20} color={quiet} />
      </View>
      {!done && (
        <View style={{ height: 4, borderRadius: radius.bar / 2, overflow: "hidden", backgroundColor: p.soft }}>
          <Animated.View style={[{ flex: 1, borderRadius: radius.bar / 2, backgroundColor: p.primary }, fill]} />
        </View>
      )}
    </Press>
  );
}

/** Time is up: espresso runs across, and glows for as long as the phone rings. Seen from the other side of the kitchen. */
function Up({ glow }: { glow: boolean }) {
  const p = usePalette();
  const still = useStill();
  const run = useSharedValue(still || !glow ? 1 : 0), light = useSharedValue(0);
  useEffect(() => { if (run.value < 1) run.value = ease(1, motion.arrive); }, [run]);
  useEffect(() => {
    light.value = glow && !still
      ? withDelay(motion.arrive, withRepeat(withSequence(withTiming(0.22, { duration: 450 }), withTiming(0, { duration: 650 })), -1))
      : withTiming(0, { duration: motion.change });
  }, [glow, still, light]);
  const across = useAnimatedStyle(() => ({ transform: [{ translateX: `${(run.value - 1) * 100}%` }] }));
  const lit = useAnimatedStyle(() => ({ opacity: light.value }));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.primary }, across]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.onPrimary }, lit]} />
    </View>
  );
}
