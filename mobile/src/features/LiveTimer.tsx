import { router, useFocusEffect } from "expo-router";
import { useCallback, useContext, useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Platform, StyleSheet, useWindowDimensions, View, type Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import { buildSteps, plan, recipeById, type DrinkId, type State } from "@/core/index.ts";
import { alertWords, spoken, timerWords } from "@/features/cook/words";
import { useTimerProgress } from "@/features/cook/useTimerProgress";
import { useStill } from "@/lib/access";
import { moveOnce } from "@/lib/nav";
import { Paint } from "@/look";
import { openDrink } from "@/store/places";
import { setRound } from "@/store/rounds";
import { act, useAppState } from "@/store/store";
import { corner, ease, motion, radius, size, space, type, usePalette } from "@/theme";
import { EARLIER, mmss, type RunningTimer } from "@/timer/clock";
import { stepOf, titleOf } from "@/timer/names";
import { showsTimer, useFreshTimer, useTimer } from "@/timer/TimerProvider";
import { Bar, Icon, InTabs, Press, Txt, useTextScale } from "@/ui";
import { sink } from "@/ui/Display";

/** iPhones from iOS 26 have a place above the tab bar for something that is going on: TimerAccessory. Elsewhere the timer is in the screen. */
export const TIMER_IN_BAR = Platform.OS === "ios" && !Platform.isPad && parseInt(String(Platform.Version), 10) >= 26;

/** The timer's step, wherever it is in the recipe now. */
function toTimer(S: State, timer: RunningTimer): State {
  // The drink was started over since: your place in the new pot counts, and the old timer is a row there.
  if (timer.round === EARLIER) return openDrink(S, timer.drink as DrinkId);
  const drink = timer.drink as DrinkId, at = openDrink(S, drink), r = recipeById(drink);
  const step = stepOf(timer, { steps: buildSteps(at, r, plan(at, r), "en"), lang: "en" });
  return openDrink(S, drink, step < 0 ? timer.step : step);
}
/** Goes to the step and the pot a timer belongs to, with the people and options that pot was started with. */
export const openPot = (timer: RunningTimer, sheet = false): void => moveOnce(() => {
  const drink = timer.drink as DrinkId;
  const { people } = act((s) => toTimer(s, timer));
  if (timer.round !== EARLIER) setRound(drink, people, timer.round ?? 1);
  if (sheet) router.back(); // a recipe does not open inside a sheet
  router.push({ pathname: "/cook/[id]", params: { id: drink } });
});

/** The timer this screen has to show in its content, or null. On the tabs of an iPhone with iOS 26 the tab bar shows it. */
export function useLiveTimer(): RunningTimer | null {
  const timer = useFreshTimer(), inTabs = useContext(InTabs);
  return TIMER_IN_BAR && inTabs ? null : timer;
}

/**
 * The running timer, for the top of every screen that is not a recipe step: put it first and it takes care of itself.
 * On a sheet, pass `sheet`. It draws nothing when there is no timer. Its line fills as the time goes, and it turns into the look's own strong colour when the time is up.
 */
export function LiveTimer({ sheet }: { sheet?: boolean }) {
  const timer = useLiveTimer();
  return timer && <Pot timer={timer} sheet={sheet} />;
}

function Pot({ timer, sheet }: { timer: RunningTimer; sheet?: boolean }) {
  const large = useTextScale() >= 1.5, narrow = useWindowDimensions().width < 360;
  const { left, done, ringing } = useTimer();
  const S = useAppState();
  const w = timerWords(S.lang);
  const { name } = recipeById(timer.drink as DrinkId);
  // What it was called when it started: people, sugar and the kitchen can have changed since.
  const step = useMemo(() => titleOf(timer, { steps: buildSteps(S, recipeById(timer.drink as DrinkId)), lang: S.lang }) ?? undefined, [S, timer]);
  const says = alertWords(name, step, undefined, S.lang);
  const title = done ? says.title : `${name} ${w.timer}`, note = done ? says.body : step;
  const text = done ? "onPrimary" : "ink", quiet = done ? "onPrimary" : "muted";

  // While this can be seen, the ringing needs no toast on top of it.
  const row = useRef<ComponentRef<typeof Pressable>>(null);
  useFocusEffect(useCallback(() => showsTimer(row), []));

  const gone = useTimerProgress(timer);
  const time = <Txt type="title" color={text} heading={false} tabular style={TIME}>{mmss(left)}</Txt>;
  return (
    <Press
      ref={row} haptic="none" feedback={done ? "button" : "row"} onPress={() => openPot(timer, sheet)}
      accessibilityLabel={done ? `${title}. ${note}` : [title, `${spoken(left, S.lang)} ${w.left}`, note].filter(Boolean).join(", ")} accessibilityHint="Opens that step"
      style={{ minHeight: size.row, justifyContent: "center", gap: space.sm, paddingVertical: space.md, ...(done && { ...corner(radius.group), overflow: "hidden", paddingHorizontal: space.xl, paddingVertical: space.lg }) }}
    >
      {done && <Up glow={ringing} />}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <View style={{ flex: 1, gap: space.hair }}>
          <Txt type={done ? "section" : "row"} heading={false} color={text} maxFontSizeMultiplier={narrow ? 1.4 : undefined}>{title}</Txt>
          {/* Large text can push the end of this row off a small screen: the time comes first. */}
          {large && !done && time}
          {!!note && <Txt type="small" color={quiet}>{note}</Txt>}
        </View>
        {!large && !done && time}
        <Icon name="next" size={20} color={quiet} />
      </View>
      {!done && <Bar progress={gone} />}
    </Press>
  );
}

/** Between a heading and the timer of a step: it can be read in passing. */
const POINTS = type.hero.fontSize * 0.8, LINE = type.hero.lineHeight * 0.8;
const TIME = { fontSize: POINTS, lineHeight: LINE, transform: [{ translateY: sink(POINTS, LINE) }] };

/** Time is up: the colour of what to press runs across, and glows for as long as the phone rings. Seen from the other side of the kitchen. */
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
      <Animated.View style={[StyleSheet.absoluteFill, across]}><Paint radius={radius.group} /></Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.onPrimary }, lit]} />
    </View>
  );
}
