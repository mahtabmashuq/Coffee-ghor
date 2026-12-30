import { useKeepAwake } from "expo-keep-awake";
import { router, useFocusEffect, useIsFocused, useNavigation } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, BackHandler, Platform, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture, type PanGestureActiveEvent } from "react-native-gesture-handler";
import Animated, { FadeInLeft, FadeInRight, useAnimatedStyle, LinearTransition, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { buildSteps, cookView, finishDrink, goView, moveStep, parseBold, plainText, recipeById, selectDrink, setLang, type DrinkId, type State } from "@/core/index.ts";
import { feel } from "@/lib/feel";
import { Kitchen, Scene } from "@/scenes";
import { act, actRewarded, getState, useAppState } from "@/store/store";
import { useStill } from "@/lib/access";
import { corner, hairline, motion, out, radius, size, space, spring, type as roles, usePalette } from "@/theme";
import { useTimer } from "@/timer/TimerProvider";
import { Button, Header, IconButton, OnSurface, ProgressSteps, RichText, Segmented, Txt, toast, useScreenInsets, useTextScale } from "@/ui";
import { drawsScene, shareHeight } from "./layout";
import { TimerPlate } from "./TimerPlate";
import { TimerRow } from "./TimerRow";
import { useHeight } from "./useHeight";
import { useTimerProgress } from "./useTimerProgress";
import { useTimerVoice } from "./useTimerVoice";
import { keepWin } from "./win";
import { timerWords } from "./words";

/** Opens a drink's steps. With `step`, at that step. */
function open(S: State, drink: DrinkId, step?: number): State {
  let next = goView(S.drink === drink ? S : selectDrink(S, drink), "cook");
  for (let i = 0; step !== undefined && next.step !== step && i < 60; i++) {
    const moved = moveStep(next, step > next.step ? 1 : -1);
    if (moved.finished) break;
    next = moved.state;
  }
  return next;
}
const cooking = (S: State, id: DrinkId): boolean => S.view === "cook" && S.drink === id;

function StayAwake() {
  // No shared tag: when one drink's steps replace another's, the old screen would switch off the new one's.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  return null;
}

/** A second tap on the last Next lands on Finish. Finish waits this long before it counts. */
const SETTLE = 600;
/** The words slide down off the counter front when a step has a timer, and back up when it has none. Not on the web: there it scales the view, and useHeight would measure the scaled text for ever. */
const drawer = LinearTransition.duration(motion.arrive).easing(out);

export function CookScreen({ id }: { id: DrinkId }) {
  const live = useAppState();
  const { timer } = useTimer();
  const focused = useIsFocused();

  // An alert, or a link, can open this screen when nothing was being cooked. The alert is about the timer's step,
  // and after a cold start the timer is read from storage a moment after this screen appears.
  const looking = useRef(false);
  useEffect(() => {
    const S = getState();
    if (!S.setupDone || cooking(S, id)) return;
    looking.current = true;
    act((s) => open(s, id));
  }, [id]);
  useEffect(() => {
    if (!looking.current || !timer) return;
    looking.current = false;
    if (timer.drink === id) act((s) => (cooking(s, id) ? open(s, id, timer.step) : s));
  }, [timer, id]);

  // However the screen goes away, the next launch must not open the recipe again. The place is kept.
  useEffect(() => () => { act((s) => (cooking(s, id) ? goView(s, "setup") : s)); }, [id]);

  // While it slides or fades away the screen keeps showing its last step.
  const [last, setLast] = useState<State | null>(null);
  const now = cooking(live, id) ? live : null;
  useEffect(() => { if (now) setLast(now); }, [now]);
  const S = now ?? last;

  const p = usePalette();
  if (!S) return <View style={{ flex: 1, backgroundColor: p.wall }} />;
  return <>{focused && <StayAwake />}<Steps id={id} S={S} onMove={() => { looking.current = false; }} /></>;
}

function Steps({ id, S, onMove }: { id: DrinkId; S: State; onMove: () => void }) {
  const p = usePalette();
  const inset = useScreenInsets();
  const scale = useTextScale();
  const reduced = useStill();
  const navigation = useNavigation();
  const frame = useWindowDimensions();
  const { timer, left, done, start, stop } = useTimer();

  const { recipe, steps, index, step, last } = useMemo(() => cookView(S), [S]);
  const w = timerWords(S.lang);
  const mine = timer && timer.drink === id && timer.step === index ? timer : null;
  const other = timer && !mine ? timer : null;
  const progress = useTimerProgress(mine);

  /* ---------- Moving ---------- */
  const way = useRef<1 | -1 | 0>(0);
  const arrived = useRef(0);
  const leaving = useRef(false);

  const exit = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    act((s) => (cooking(s, id) ? goView(s, "setup") : s));
    const state = navigation.getState();
    const under = state?.routes[state.index - 1];
    // Always lands on the recipe, where the button offers to go on from this step.
    if (under?.name === "drink/[id]" && (under.params as { id?: string } | undefined)?.id === id) router.back();
    else router.replace({ pathname: "/drink/[id]", params: { id } });
  }, [id, navigation]);
  useFocusEffect(useCallback(() => {
    leaving.current = false;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { exit(); return true; });
    return () => sub.remove();
  }, [exit]));

  const finish = () => {
    if (leaving.current || Date.now() - arrived.current < SETTLE) return;
    const F = finishDrink(getState());
    if (!F) return;
    leaving.current = true;
    actRewarded(() => F, { quiet: true });
    keepWin(F);
    if (timer?.drink === id) stop();
    feel.press();
    router.replace({ pathname: "/done/[t]", params: { t: String(F.entry.t) } });
  };

  /** Next, Back or a swipe. False when there is no step that way. */
  const go = (by: 1 | -1): boolean => {
    const from = getState();
    if (leaving.current || !cooking(from, id)) return false;
    const moved = moveStep(from, by);
    if (moved.finished || moved.state.step === from.step) return false;
    onMove();
    way.current = by;
    arrived.current = Date.now();
    // Its step has been seen, so a finished timer does not follow along.
    if (done && timer?.drink === id && timer.step === from.step) stop();
    act(() => moved.state);
    const view = cookView(moved.state);
    AccessibilityInfo.announceForAccessibility(`Step ${view.index + 1} of ${view.steps.length}. ${view.step.t}`);
    return true;
  };

  /* ---------- The timer ---------- */
  const place = useMemo(() => {
    if (!other) return null;
    const list = other.drink === id ? steps : buildSteps(S, recipeById(other.drink as DrinkId));
    const at = list[other.step];
    // The kitchen may have changed since it started. Then only the drink is certain.
    const title = at?.timer ? at.t : null;
    return other.drink === id ? title ?? recipe.name : [recipeById(other.drink as DrinkId).name, title].filter(Boolean).join(": ");
  }, [other, id, steps, S, recipe]);
  useTimerVoice(timer, left, done, mine ? step.t : place, S.lang);

  // Start and Stop are one button, so a double tap must not start a timer and stop it again.
  const pressed = useRef(0);
  const once = () => { const t = Date.now(), ok = t - pressed.current > 500; if (ok) pressed.current = t; return ok; };
  const stopTimer = () => { if (once()) stop(); };
  const startTimer = () => {
    if (!step.timer || !once()) return;
    onMove();
    if (other && !done) toast("The other timer has stopped", { icon: "clock" });
    start({ drink: id, step: index, seconds: step.timer, title: `${w.up}: ${step.t}`, body: plainText(step.d) });
  };
  const openTimer = () => {
    if (!other || leaving.current) return;
    onMove();
    const drink = other.drink as DrinkId;
    way.current = other.step < index ? -1 : 1;
    act((s) => open(s, drink, other.step));
    if (drink !== id) { leaving.current = true; router.replace({ pathname: "/cook/[id]", params: { id: drink } }); }
  };

  /* ---------- Swipe ---------- */
  const pull = useSharedValue(0);
  const swiped = (by: 1 | -1 | 0) => {
    if (by && go(by)) { feel.press(); pull.value = 0; }
    else pull.value = reduced ? 0 : withSpring(0, spring.move);
  };
  // A running timer draws this screen four times a second. The gesture must stay the same object, or a swipe could be cut short.
  const latest = useRef(swiped);
  useEffect(() => { latest.current = swiped; });
  const pan = usePanGesture(useMemo(() => {
    const onSwipe = (by: 1 | -1 | 0) => latest.current(by);
    return {
      // The first points at each side belong to Android's back gesture. On iPhone it is off here, so a swipe from the edge is a step back.
      hitSlop: Platform.OS === "android" ? { left: -24, right: -24 } : undefined,
      activeOffsetX: [-20, 20] as [number, number],
      failOffsetY: [-12, 12] as [number, number],
      maxPointers: 1,
      onUpdate: (e: PanGestureActiveEvent) => { "worklet"; if (!reduced) pull.value = e.translationX * 0.4; },
      onDeactivate: (e: PanGestureActiveEvent & { canceled: boolean }) => {
        "worklet";
        const far = Math.abs(e.translationX) > 60 || (Math.abs(e.velocityX) > 600 && e.translationX * e.velocityX > 0);
        scheduleOnRN(onSwipe, !far || e.canceled ? 0 : e.translationX < 0 ? 1 : -1);
      },
    };
  }, [reduced, pull]));
  const pulled = useAnimatedStyle(() => ({ transform: [{ translateX: pull.value }] }));

  /* ---------- Sharing the height ---------- */
  const [box, setBox] = useState({ w: frame.width, h: frame.height });
  const head = useHeight(), front = useHeight(), row = useHeight(), title = useHeight(), text = useHeight(), foot = useHeight();
  const low = box.h < 620;
  const slab = low ? 22 : 30;
  const counter = step.timer ? slab + space.sm + front.height + (low ? space.md : space.lg) : slab;
  const above = space.lg, below = space.lg;
  const textTop = above + title.height + space.sm;
  const given = { width: box.w, words: textTop + text.height + below, textTop, line: roles.step.lineHeight * scale };
  const free = box.h - head.height - counter - row.height - foot.height;
  let share = shareHeight({ ...given, free });
  // With no scene nothing stands on the counter's top edge, so the words get that height too.
  const spare = step.timer && !drawsScene(share.scene) ? slab - space.xs : 0;
  if (spare) share = { ...shareHeight({ ...given, free: free + spare }), scene: 0 };
  const kitchen = {
    width: box.w, height: Math.round(head.height + counter - spare) + share.scene, counterHeight: Math.round(counter - spare), topInset: Math.round(head.height),
  };
  const words = useRef<ComponentRef<typeof ScrollView>>(null);
  const cut = given.words > box.h - kitchen.height - row.height - foot.height + 1;
  useEffect(() => { if (cut) words.current?.flashScrollIndicators(); }, [cut, index]);

  const side = { paddingLeft: inset.left + size.gutter, paddingRight: inset.right + size.gutter };
  const column = { width: "100%", maxWidth: size.maxWidth - size.gutter * 2, alignSelf: "center" } as const;
  const plateWidth = Math.min(box.w - inset.left - inset.right, size.maxWidth) - size.gutter * 2;
  const squeezed = scale >= 1.5 && box.w < 420;
  const arrive = (way.current >= 0 ? FadeInRight : FadeInLeft).duration(motion.change).easing(out).withInitialValues({ opacity: 0, transform: [{ translateX: way.current * 28 }] });

  return (
    <View style={{ flex: 1, backgroundColor: p.surface }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height })); }}>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View style={{ flex: 1 }} collapsable={false}>
          <View style={{ height: kitchen.height }}>
            <View style={{ position: "absolute", left: 0, top: 0 }}>
              {drawsScene(share.scene)
                ? <Scene a={step.a} o={step.o} recipe={recipe} progress={step.timer ? progress : null} way={way.current} {...kitchen} />
                : <Kitchen reach={{ left: 1, right: 1, top: 1 }} {...kitchen}>{null}</Kitchen>}
            </View>
            <View {...head.props} style={[side, { paddingTop: inset.top, paddingBottom: space.sm }]}>
              <View style={column}>
                <Header
                  onBack={exit} backIcon="x" backLabel="Exit" showBackLabel
                  right={(
                    <Segmented
                      fit hideLabel label="Step language" value={S.lang} onChange={(lang) => act((s) => setLang(s, lang))}
                      options={[{ value: "en", label: "EN", accessibilityLabel: "English" }, { value: "bn", label: "BN", accessibilityLabel: "Banglish" }]}
                    />
                  )}
                />
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md, paddingBottom: space.xs }}>
                  <Txt type="smallStrong" maxFontSizeMultiplier={1.3} style={{ flexShrink: 1 }}>{`${recipe.name} for ${S.people}`}</Txt>
                  <Txt type="smallStrong" maxFontSizeMultiplier={1.3} tabular aria-hidden accessibilityElementsHidden importantForAccessibility="no" style={{ flexShrink: 0 }}>{`${index + 1} of ${steps.length}`}</Txt>
                </View>
                <ProgressSteps total={steps.length} index={index} hideCount />
              </View>
            </View>
            {step.timer !== undefined && (
              <View style={[side, { position: "absolute", left: 0, right: 0, bottom: low ? space.md : space.lg }]}>
                <View {...front.props} style={column}>
                  <TimerPlate
                    total={mine?.total ?? step.timer} state={!mine ? "ready" : done ? "done" : "running"} left={left} progress={progress}
                    lang={S.lang} width={plateWidth} onStart={startTimer} onStop={stopTimer}
                  />
                </View>
              </View>
            )}
          </View>
          <OnSurface value>
            <Animated.View layout={reduced || !way.current || Platform.OS === "web" ? undefined : drawer} style={{ flex: 1, backgroundColor: p.surface }}>
            {other && place && (
              <View {...row.props} style={[side, { paddingTop: space.md }]}>
                <View style={column}><TimerRow left={left} done={done} place={place} lang={S.lang} onOpen={openTimer} onStop={stop} /></View>
              </View>
            )}
            <ScrollView key={index} ref={words} style={{ flex: 1 }} contentContainerStyle={[side, { paddingTop: above + share.air, paddingBottom: below }]} persistentScrollbar>
              <Animated.View style={[column, pulled]}>
                <Animated.View entering={reduced ? undefined : arrive} style={{ gap: space.sm }}>
                  <View {...title.props}><Txt type="title">{step.t}</Txt></View>
                  <View {...text.props}><RichText type="step" segments={parseBold(step.d)} /></View>
                </Animated.View>
              </Animated.View>
            </ScrollView>
            </Animated.View>
          </OnSurface>
        </View>
      </GestureDetector>
      <OnSurface value>
        <View {...foot.props} style={[side, { paddingTop: space.md, paddingBottom: Math.max(inset.bottom, space.lg), borderTopWidth: hairline, borderTopColor: cut ? p.hair : "transparent" }]}>
          <View style={[column, { flexDirection: "row", gap: space.sm }]}>
            {squeezed
              ? <IconButton icon="back" label="Back" kind="soft" haptic="press" disabled={index === 0} onPress={() => go(-1)} style={{ width: size.button, height: "auto", minHeight: size.button, ...corner(radius.button) }} />
              : <Button label="Back" kind="soft" icon="back" disabled={index === 0} onPress={() => go(-1)} />}
            <Button label={last ? "Finish" : "Next"} icon={last ? "check" : undefined} iconAfter={last ? undefined : "next"} haptic={last ? "none" : "press"} onPress={last ? finish : () => go(1)} style={{ flex: 1 }} />
          </View>
        </View>
      </OnSurface>
    </View>
  );
}
