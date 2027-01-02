import { useKeepAwake } from "expo-keep-awake";
import { router, useFocusEffect, useIsFocused, useNavigation } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, BackHandler, Platform, ScrollView, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { GestureDetector, usePanGesture, type PanGestureActiveEvent } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { buildSteps, cookView, finishDrink, goView, moveStep, plan, recipeById, setLang, type DrinkId, type State } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { feel } from "@/lib/feel";
import { moveOnce } from "@/lib/nav";
import { cover, finishName, FootArt, Grain, prefetchArt, sceneName, shot, useLook } from "@/look";
import { forgetArt } from "@/look/pictures";
import { openDrink } from "@/store/places";
import { setRound, useRound } from "@/store/rounds";
import { act, actRewarded, getState, useAppState } from "@/store/store";
import { clear, corner, ease, motion, radius, size, space, spring, usePalette } from "@/theme";
import { EARLIER, type RunningTimer } from "@/timer/clock";
import { isOwn, stepOf, titleOf } from "@/timer/names";
import { useTimer } from "@/timer/TimerProvider";
import { Bar, Button, Display, Icon, IconButton, On, Press, Segmented, Txt, toast, useControlFill, useScreenInsets, useTextScale } from "@/ui";
import { leastPicture, pictureHeight, roomy, SHAPE, slideOf, twoPanes } from "./layout";
import { Picture, type Shot } from "./Picture";
import { nextPot, nextStop, titleIn, type Stop } from "./route";
import { Clock } from "@/ui/clock";
import { Slide } from "@/ui/Slide";
import { KeyLine, StepText } from "./StepText";
import { TimerPanel } from "./TimerPanel";
import { ForgotRow, TimerRow } from "./TimerRow";
import { useHeight } from "./useHeight";
import { useTimerProgress } from "./useTimerProgress";
import { useTimerVoice } from "./useTimerVoice";
import { keepWin } from "./win";
import { timerWords } from "./words";

/** Moves inside the drink that is being made. */
function toStep(S: State, step: number): State {
  let next = S;
  for (let i = 0; next.step !== step && i < 60; i++) {
    const moved = moveStep(next, step > next.step ? 1 : -1);
    if (moved.finished) break;
    next = moved.state;
  }
  return next;
}
/** Where a timer's step is in this recipe now. People, sugar or the kitchen can have changed since it started. */
function stepFor(S: State, timer: RunningTimer): number {
  const at = stepOf(timer, { steps: buildSteps(S, recipeById(timer.drink as DrinkId)), lang: S.lang });
  return at < 0 ? timer.step : at;
}

/** Moves a screen reader to the title of the step that has just come. One swipe on from there are the instructions. */
function readFrom(view: ComponentRef<typeof View> | null): void {
  if (!view) return;
  if (Platform.OS === "web") {
    const title = view as unknown as HTMLElement;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  } else AccessibilityInfo.sendAccessibilityEvent(view, "focus");
}
const cooking = (S: State, id: DrinkId): boolean => S.view === "cook" && S.drink === id;

function StayAwake() {
  // No shared tag: when one drink's steps replace another's, the old screen would switch off the new one's.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  return null;
}

/** A second tap on the last Next lands on Finish. Finish waits this long before it counts. */
const SETTLE = 600;
/** The second of two quick taps lands on a step nobody has read yet. For this long after a step has come, its buttons do nothing. A swipe is never a double tap. */
const TAP = 400;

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
    act((s) => openDrink(s, id));
  }, [id]);
  useEffect(() => {
    if (!looking.current || !timer) return;
    looking.current = false;
    // A pot from before the drink was started over: your own place in the new one counts, and the old timer is a row on every step.
    if (timer.drink !== id || timer.round === EARLIER) return;
    act((s) => (cooking(s, id) ? toStep(s, stepFor(s, timer)) : s));
    setRound(id, getState().people, timer.round ?? 1);
  }, [timer, id]);

  // However the screen goes away, the next launch must not open the recipe again. The place is kept.
  useEffect(() => () => { act((s) => (cooking(s, id) ? goView(s, "setup") : s)); forgetArt(); }, [id]);

  // While it slides or fades away the screen keeps showing its last step.
  const [last, setLast] = useState<State | null>(null);
  const now = cooking(live, id) ? live : null;
  useEffect(() => { if (now) setLast(now); }, [now]);
  const S = now ?? last;

  const p = usePalette();
  if (!S) return <View style={{ flex: 1, backgroundColor: p.bg }} />;
  return <>{focused && <StayAwake />}<Steps id={id} S={S} onMove={() => { looking.current = false; }} /></>;
}

function Steps({ id, S, onMove }: { id: DrinkId; S: State; onMove: () => void }) {
  const p = usePalette(), look = useLook();
  const inset = useScreenInsets();
  const scale = useTextScale();
  const reduced = useStill();
  const navigation = useNavigation();
  const frame = useWindowDimensions();
  const { timer, left, done, ringing, start, stop } = useTimer();

  const { recipe, steps, index, step, last } = useMemo(() => cookView(S), [S]);
  const brews = useMemo(() => plan(S, recipe).brews, [S, recipe]), round = useRound(id, S.people);
  const at = { round, brews };
  const w = timerWords(S.lang), title = titleIn(step, at, S.lang);
  // The timer of the first pot, or of an earlier try, says nothing about this pot.
  const mine = timer && isOwn(timer, { drink: id, step: index, round, steps, lang: S.lang }) ? timer : null;
  const other = timer && !mine ? timer : null;
  const progress = useTimerProgress(mine);
  const state = !mine ? "ready" : done ? "done" : "running";

  /* ---------- Moving ---------- */
  const way = useRef<1 | -1 | 0>(0);
  const arrived = useRef(0);
  const opened = useRef(Date.now());
  const since = () => Date.now() - Math.max(arrived.current, opened.current);
  const leaving = useRef(false);
  /** The steps, by round, whose timer has been started. Then Next is the button to press, also after Stop. */
  const timed = useRef(new Set<string>());
  /** The pot's own step, left without its timer. */
  const [forgot, setForgot] = useState<{ step: number; seconds: number } | null>(null);
  const here = `${index} ${round}`;
  if (mine) timed.current.add(here);
  const waiting = step.timer !== undefined && !timed.current.has(here);

  const exit = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    act((s) => (cooking(s, id) ? goView(s, "setup") : s));
    const nav = navigation.getState();
    const under = nav?.routes[nav.index - 1];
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
    if (leaving.current || since() < SETTLE) return;
    const F = finishDrink(getState());
    if (!F) return;
    leaving.current = true;
    actRewarded(() => F, { quiet: true });
    keepWin(F);
    // A pot from before the drink was started over may still be on the heat. Its timer goes on, on the next page.
    if (timer?.drink === id && timer.round !== EARLIER) stop();
    feel.press();
    router.replace({ pathname: "/done/[t]", params: { t: String(F.entry.t) } });
  };

  /** Goes to a step. False when nothing moved. */
  const moveTo = (to: Stop | null, by: 1 | -1): boolean => {
    const from = getState();
    if (!to || leaving.current || !cooking(from, id)) return false;
    const next = toStep(from, to.index);
    if (next.step === from.step) return false;
    onMove();
    way.current = by;
    arrived.current = Date.now();
    setForgot(by > 0 && waiting && step.a === "brew" && step.timer! >= 180 ? { step: index, seconds: step.timer! } : null);
    if (to.round !== round) setRound(id, S.people, to.round);
    act(() => next);
    // Its step has been seen, so a finished timer does not follow along. After the move, so the picture that goes stays full.
    if (done && mine) stop();
    return true;
  };
  const name = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!arrived.current) return;
    const id = setTimeout(() => readFrom(name.current), 100);
    return () => clearTimeout(id);
  }, [here]);
  /** Next, Back or a swipe. */
  const go = (by: 1 | -1): boolean => moveTo(nextStop(steps, index, by, at), by);
  // The last pot has no "brew again" step, so this one always has another pot after it.
  const again = step.a === "again" && round < brews;
  const nextPotNow = () => {
    if (since() < TAP || !moveTo(nextPot(steps, at), -1)) return;
    // The pot whose time was up is empty by now.
    if (done && timer?.drink === id && steps[stepFor(S, timer)]?.a === "brew") stop();
  };
  const press = (by: 1 | -1) => { if (since() >= TAP) go(by); };

  /* ---------- The timer ---------- */
  const place = useMemo(() => {
    if (!other) return null;
    const drink = recipeById(other.drink as DrinkId), { name } = drink;
    const what = titleOf(other, { steps: other.drink === id ? steps : buildSteps(S, drink), lang: S.lang });
    return other.drink === id ? what ?? name : [name, what].filter(Boolean).join(": ");
  }, [other, id, S, steps]);
  /** The pot comes off at the first gurgle, mostly before five minutes. On every later step its timer is about a pot in the sink. */
  const potOff = !!other && other.drink === id && steps[stepFor(S, other)]?.a === "brew" && (round > (other.round ?? 1) || (round === (other.round ?? 1) && index > stepFor(S, other)));
  /** A pot from before this drink was started over. It has no step here to go to. */
  const old = !!other && other.drink === id && other.round === EARLIER;
  useTimerVoice(timer, left, done, mine ? title : place, S.lang);

  // Start and Stop are one button, so a double tap must not start a timer and stop it again.
  const pressed = useRef(0);
  const once = () => { const t = Date.now(), ok = t - pressed.current > 500 && t - arrived.current >= TAP; if (ok) pressed.current = t; return ok; };
  const stopTimer = () => { if (once()) stop(); };
  const begin = (at: number, seconds: number) => {
    if (!once()) return;
    onMove();
    setForgot(null);
    if (other && !done) toast(w.otherStopped, { icon: "clock" });
    const titled = (lang: State["lang"]) => buildSteps(S, recipe, undefined, lang)[at].t;
    start({ drink: id, step: at, seconds, round, title: { en: titled("en"), bn: titled("bn") } });
  };
  const startTimer = () => { if (step.timer) begin(index, step.timer); };
  const openTimer = () => {
    if (!other || leaving.current || !once()) return;
    onMove();
    setForgot(null);
    const drink = other.drink as DrinkId, pot = other.round ?? 1, earlier = pot === EARLIER;
    way.current = drink === id && (pot === round ? stepFor(S, other) < index : pot < round) ? -1 : 1;
    arrived.current = Date.now();
    act((s) => (drink === id ? toStep(s, stepFor(s, other)) : openDrink(s, drink, earlier ? undefined : stepFor(openDrink(s, drink), other))));
    // The pot it was started for, which may not be the one you are on.
    if (!earlier) setRound(drink, getState().people, pot);
    if (drink !== id) { leaving.current = true; router.replace({ pathname: "/cook/[id]", params: { id: drink } }); }
  };

  /* ---------- Swipe ---------- */
  const pull = useSharedValue(0);
  const swiped = (by: 1 | -1 | 0) => {
    if (by && go(by)) { feel.press(); pull.value = 0; }
    else pull.value = reduced ? 0 : withSpring(0, spring.move);
  };
  // A running timer draws this screen every second. The gesture must stay the same object, or a swipe could be cut short.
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
  const wide = twoPanes(box.w, box.h);
  const half = Math.round(box.w / 2);
  const head = useHeight(), clock = useHeight(), row = useHeight(), text = useHeight(), foot = useHeight();
  // The foot of the page begins to fade in this far above the buttons.
  const end = 40;
  const air = step.timer ? space.md : space.xl;
  const strip = Math.max(head.height, inset.top + 60);
  // A pot burns without the end of this step, so it has to be read without scrolling. When the words do not fit, the clock and the picture
  // give up more. When that is not enough either, that one sentence stands above the others too. Found out once for a step on a screen:
  // both change the sum they come from, and it would go back and forth.
  const brewing = step.a === "brew", pinned = useHeight();
  const spot = [here, box.w, box.h, scale, S.lang, !!other || !!forgot, done].join(" ");
  const [fitted, setFitted] = useState({ spot: "", key: false });
  const tight = fitted.spot === spot, key = tight && fitted.key;
  useLayoutEffect(() => {
    if (!step.timer || key || (tight && !brewing) || !(brewing || scale >= 1.4 || box.h < 700)) return;
    const least = wide ? 0 : leastPicture({ height: box.h, head: Math.max(head.now(), inset.top + 60), scale, tight });
    if (least + row.now() + clock.now() + air + text.now() + end + foot.now() > box.h + 1) setFitted({ spot, key: tight });
  });
  // The row about another pot gives way too, and is the first thing under the sentence. Not once it has something to say.
  const yields = key && !!other && !done;
  const below = clock.height + (yields ? 0 : row.height);
  // Where hardly a line of the rest would be left to scroll in, it goes up with them.
  const goes = key && box.h - (wide ? 0 : strip + 20) - below - pinned.height - foot.height < 96;
  const need = air + text.height + end + (goes ? pinned.height : 0) + (yields ? row.height : 0);
  const over = below + (key && !goes ? pinned.height : 0);
  const shown = wide ? box.h : pictureHeight({ width: box.w, height: box.h, head: strip, rest: over + need + foot.height, scale, tight: tight && brewing });
  // It is always drawn whole, and the page lies over its lower part. So when its share changes, everything glides and nothing is cropped anew.
  const picture = wide ? { w: half, h: box.h } : { w: box.w, h: Math.max(Math.round(box.w > 500 ? Math.min(box.w * SHAPE, box.h * 0.475) : box.w * SHAPE), shown) };
  const centre = useMemo(() => {
    const s = shot(look.id, sceneName(step.a, step.o, id)), c = cover(picture.w, picture.h, s);
    return c.top + s.focus[1] * c.height;
  }, [look.id, step.a, step.o, id, picture.w, picture.h]);
  const slide = wide ? 0 : slideOf(picture.h, shown, centre, strip);
  const top = wide ? 0 : shown, tall = box.h - top;
  const y = useSharedValue(top), up = useSharedValue(slide);
  const placed = useRef(0);
  useEffect(() => {
    // Turning the phone, and the first moments while everything is being measured, are not something to watch.
    const now = Date.now(), glide = !reduced && arrived.current > 0 && now - arrived.current < 1500 && placed.current > 0;
    placed.current = now;
    y.value = glide ? ease(top, motion.arrive) : top;
    up.value = glide ? ease(slide, motion.arrive) : slide;
  }, [top, slide, reduced, y, up]);
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const film = useAnimatedStyle(() => ({ transform: [{ translateY: -up.value }] }));

  const words = useRef<ComponentRef<typeof ScrollView>>(null);
  const cut = need > tall - over - foot.height + 1;
  useEffect(() => { if (cut) words.current?.flashScrollIndicators(); }, [cut, index]);
  /** The step whose words have been scrolled. */
  const [moved, setMoved] = useState<string | null>(null);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setMoved(e.nativeEvent.contentOffset.y > 8 ? here : null);
  const more = cut && moved !== here;

  // The next picture is decoded before it is asked for.
  const after = nextStop(steps, index, 1, at);
  const coming = after ? sceneName(steps[after.index].a, steps[after.index].o, id) : finishName(id);
  useEffect(() => { prefetchArt(look.id, [coming]); }, [look.id, coming]);

  /* ---------- Drawing ---------- */
  const gutter = wide ? space.xxl : size.gutter;
  const side = { paddingLeft: (wide ? 0 : inset.left) + gutter, paddingRight: inset.right + gutter };
  const column = { width: "100%", maxWidth: size.maxWidth - size.gutter * 2, alignSelf: "center" } as const;
  const room = Math.min((wide ? box.w - half : box.w - inset.left) - inset.right - gutter * 2, size.maxWidth - size.gutter * 2);
  const large = scale >= 1.5, squeezed = large && room < 380;
  const still: Shot = { id: here, step, drink: id, timer: mine };
  const dark = look.scheme === "dark" ? p.bg : p.ink;
  const timing = step.timer !== undefined;
  // A tablet stands on the counter, further away than a phone is held.
  const far = roomy(box.w, box.h, scale), most = timing ? (far ? 46 : tight ? 26 : 34) : far ? 52 : 42;
  const sentence = key && (
    <View {...pinned.props} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={goes ? { paddingBottom: space.lg } : [side, { paddingTop: space.xs, paddingBottom: space.sm }]}>
      <View style={column}><KeyLine text={step.d} narrow={room < 300} /></View>
    </View>
  );

  const about = (other && place) || forgot ? (
    <View style={yields ? { paddingBottom: space.lg } : [side, { paddingTop: (wide ? inset.top : 0) + space.md, paddingBottom: space.xs }]}>
      <View style={column}>
        {other && place
          ? <TimerRow left={left} done={done} place={place} lang={S.lang} width={room} potOff={potOff} onOpen={old ? undefined : openTimer} onStop={stopTimer} />
          : forgot && <ForgotRow seconds={forgot.seconds} lang={S.lang} onStart={() => begin(forgot.step, forgot.seconds)} />}
      </View>
    </View>
  ) : null;

  const line = timing && <Bar progress={progress} flush over="art" height={8} style={{ position: "absolute", left: 0, right: 0, ...(wide ? { bottom: 0 } : { top: -8 }) }} />;
  return (
    <View
      style={{ flex: 1, backgroundColor: p.bg, overflow: "hidden" }} onAccessibilityEscape={exit}
      // Two fingers, tapped twice, start the timer. They never stop one that runs on a real flame.
      onMagicTap={timing ? () => { if (!mine || done) startTimer(); } : undefined}
      onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height })); }}
    >
      <Clock art />
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View style={{ flex: 1 }} collapsable={false}>
          <View style={{ position: "absolute", left: 0, top: 0, width: picture.w, height: picture.h, overflow: "hidden" }}>
            <Animated.View style={film}><Picture shot={still} width={picture.w} height={picture.h} /></Animated.View>
            {wide && line}
          </View>
          <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: picture.w, height: Math.round(strip * 1.45), backgroundImage: `linear-gradient(to bottom, ${clear(dark, 0.66)}, ${clear(dark, 0.58)} 60%, ${clear(dark)})` }} />

          <Animated.View style={[{ position: "absolute", left: wide ? half : 0, right: 0, top: 0, height: tall }, panel]}>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }]}><Grain /></View>
            {!look.foot && <Melt wide={wide} size={wide || !timing ? MELT : Math.max(16, MELT - (picture.h - shown - slide))} />}
            {!wide && line}
            {!yields && <View {...row.props}>{about ?? (wide && <View style={{ height: inset.top + space.md }} />)}</View>}
            {yields && wide && <View style={{ height: inset.top + space.md }} />}
            <View {...clock.props}>
              {timing && (
                <TimerPanel
                  total={mine?.total ?? step.timer!} state={state} left={left} ringing={ringing} lang={S.lang} width={room} side={side} screen={box.h} max={far ? 140 : undefined} tight={tight}
                  onStart={startTimer} onStop={stopTimer}
                />
              )}
            </View>
            {!goes && sentence}
            <ScrollView key={here} ref={words} onScroll={onScroll} scrollEventThrottle={100} style={{ flex: 1 }} contentContainerStyle={[side, { paddingTop: air, paddingBottom: foot.height + end }]} persistentScrollbar>
              {goes && sentence}
              {yields && <View {...row.props}>{about}</View>}
              <Animated.View style={[column, pulled]}>
                <Slide x={way.current * 28}>
                  <View {...text.props} style={{ gap: timing ? space.xs : space.md }}>
                    <Display ref={name} max={most} min={tight ? 21 : timing ? 23 : 31} lines={large ? 4 : 3} label={`Step ${index + 1} of ${steps.length}. ${title}${forgot ? `. ${w.forgot}` : ""}`}>{title}</Display>
                    <StepText text={step.d} strong={brewing} points={far ? 26 : undefined} />
                    {again && <Button label={w.skip(steps[index + 1]?.a === "milk")} kind="soft" iconAfter="next" onPress={() => press(1)} style={{ alignSelf: "flex-start", marginTop: space.md }} />}
                  </View>
                </Slide>
              </Animated.View>
            </ScrollView>
          </Animated.View>

          <View {...head.props} pointerEvents="box-none" style={{ position: "absolute", left: 0, top: 0, width: picture.w, paddingTop: inset.top + space.xs, paddingLeft: inset.left + size.gutter, paddingRight: (wide ? 0 : inset.right) + size.gutter }}>
            <On ground="art"><Top drink={recipe.name} people={S.people} index={index} total={steps.length} pot={brews > 1 ? `Brew ${round} of ${brews}` : null} lang={S.lang} width={picture.w} brief={tight && brewing} onExit={() => moveOnce(exit)} /></On>
          </View>
        </View>
      </GestureDetector>

      <View {...foot.props} pointerEvents="box-none" style={[side, { position: "absolute", left: wide ? half : 0, right: 0, bottom: 0, paddingTop: space.md, paddingBottom: Math.max(inset.bottom, space.lg) + space.xs }]}>
        <FootArt height={Math.max(wide ? 0 : 150, foot.height + 44)} />
        <On ground="foot">
          {more && <More onPress={() => words.current?.scrollTo({ y: Math.max(80, tall - over - foot.height - 80), animated: !reduced })} />}
          <View style={[column, { flexDirection: "row", gap: space.sm }]}>
            {squeezed
              ? <IconButton icon="back" label="Back" kind="soft" haptic="press" disabled={index === 0} onPress={() => press(-1)} style={{ width: size.button, height: "auto", minHeight: size.button, ...corner(radius.button) }} />
              : <Button label="Back" kind="soft" icon="back" disabled={index === 0} onPress={() => press(-1)} />}
            {again
              ? <Button label={w.pot(round + 1, brews)} icon={large || room < 340 ? undefined : "refresh"} accessibilityLabel={`Start brew ${round + 1} of ${brews}`} onPress={nextPotNow} style={{ flex: 1, minWidth: 0 }} />
              : <Button label={last ? "Finish" : "Next"} kind={waiting ? "soft" : "primary"} icon={last ? "check" : undefined} iconAfter={last ? undefined : "next"} haptic={last ? "none" : "press"} onPress={last ? finish : () => press(1)} style={{ flex: 1, minWidth: 0 }} />}
          </View>
        </On>
      </View>
    </View>
  );
}

/** The words go on under the buttons. It stands over them, and goes when they are moved. Counted from the top: a phone leaves padding out of a percentage, a browser does not. */
function More({ onPress }: { onPress: () => void }) {
  const p = usePalette(), fill = p[useControlFill()];
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: space.sm - size.touch, height: size.touch, alignItems: "center" }}>
      <Press haptic="none" feedback="dim" onPress={onPress} accessibilityLabel="Read the rest" style={{ width: size.touch, height: size.touch, alignItems: "center", justifyContent: "flex-end" }}>
        <View style={{ width: MORE, height: MORE, ...corner(MORE / 2), backgroundColor: p.bg }}>
          <View style={{ flex: 1, ...corner(MORE / 2), backgroundColor: fill, alignItems: "center", justifyContent: "center", transform: [{ rotate: "90deg" }] }}><Icon name="next" size={20} fixed /></View>
        </View>
      </Press>
    </View>
  );
}
const MORE = 32;

/** Over the picture: the way out, which recipe and how far, and the language of the steps. */
function Top({ drink, people, index, total, pot, lang, width, brief, onExit }: { drink: string; people: number; index: number; total: number; pot: string | null; lang: State["lang"]; width: number; /** The words of the step need the room. */ brief: boolean; onExit: () => void }) {
  const scale = useTextScale(), big = Math.min(1.3, scale);
  // Too little room between the two sides for the longest word: the words go under them.
  const longest = Math.max(...drink.split(" ").map((x) => x.length), pot ? 11 : 0);
  const under = width - size.gutter * 2 - size.touch - space.md * 2 - (Math.max(size.touch, 24 + 22 * Math.min(2, scale)) * 2 + 8) < longest * 8.4 * big;
  const words = (
    <View style={{ flexShrink: 1, flexGrow: 1, flexBasis: 0 }}>
      <Txt type="smallStrong" maxFontSizeMultiplier={1.3} numberOfLines={brief && under ? 1 : undefined} accessibilityLabel={`${drink} for ${people}`}>{brief && under ? drink : `${drink} for\u00a0${people}`}</Txt>
      <View accessible accessibilityRole="progressbar" accessibilityLabel="Recipe progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1} aria-valuetext={`Step ${index + 1} of ${total}${pot ? `. ${pot}` : ""}`} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.md }}>
        <Txt type="small" maxFontSizeMultiplier={1.3} tabular>{`${index + 1} of ${total}`}</Txt>
        {pot && <Txt type="small" maxFontSizeMultiplier={1.3} tabular>{pot}</Txt>}
      </View>
    </View>
  );
  return (
    <>
      <View style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.md }}>
        <IconButton icon="x" label="Exit" kind="soft" onPress={onExit} style={{ marginLeft: -space.xs }} />
        {under ? <View style={{ flex: 1 }} /> : words}
        <Segmented
          fit hideLabel label="Step language" value={lang} onChange={(to) => act((s) => setLang(s, to))}
          options={[{ value: "en", label: "EN", accessibilityLabel: "English" }, { value: "bn", label: "BN", accessibilityLabel: "Banglish" }]}
        />
      </View>
      {under && <View style={{ flexDirection: "row", paddingBottom: space.xs }}>{words}</View>}
    </>
  );
}

/**
 * In a look whose pictures end in the page's own colour, the last of the picture turns into it, grain and all.
 * Short where a timed step cuts the picture low: the flame is down there, and a flame in the dark looks like it is out.
 */
function Melt({ wide, size: m }: { wide: boolean; size: number }) {
  const p = usePalette();
  if (wide) return <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: -MELT, width: MELT + 1, backgroundImage: `linear-gradient(to left, ${p.bg}, ${clear(p.bg)})` }} />;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: -m, height: m + 1 }}>
      <View style={[StyleSheet.absoluteFill, { backgroundImage: `linear-gradient(to top, ${p.bg}, ${clear(p.bg)})` }]} />
      {[0.3, 0.6, 0.9].map((opacity, i) => <Grain key={i} style={{ top: m / 2 + (m / 6) * i, height: m / 6, opacity }} />)}
    </View>
  );
}
const MELT = 60;
