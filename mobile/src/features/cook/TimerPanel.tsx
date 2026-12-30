import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import { formatTimer, type Lang } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { Paint, useLook } from "@/look";
import { clear, ease, motion, size, space, usePalette } from "@/theme";
import { Button, Display, Figure, figureSize, Txt, useTextScale } from "@/ui";
import { spoken, timerWords } from "./words";

export type TimerPanelProps = {
  /** Length of the step's timer in seconds. */
  total: number;
  state: "ready" | "running" | "done";
  left: number;
  /** Done, and nobody has touched the phone yet. */
  ringing: boolean;
  lang: Lang;
  /** The width of the words, to choose a layout that fits them, and the space beside them up to the edges. */
  width: number;
  side: { paddingLeft: number; paddingRight: number };
  /** The height of the screen. A low one gets smaller figures. */
  screen: number;
  /** The largest the figures get, in points. A tablet has room for more. */
  max?: number;
  /** The words of the step need the room: smaller figures, and always one row. */
  tight?: boolean;
  onStart: () => void;
  onStop: () => void;
};

/** The timer, straight under its picture and read from across the kitchen. All three states have the same size and the same place for the button. */
export function TimerPanel({ total, state, left, ringing, lang, width, side, screen, max = 112, tight = false, onStart, onStop }: TimerPanelProps) {
  const scale = useTextScale(), big = Math.min(1.3, scale);
  const w = timerWords(lang), all = formatTimer(total);
  const label = state === "done" ? w.again : state === "running" ? w.stop : w.start;

  // The figures get what the button leaves. When that is little, first the button's icon goes, then the button goes under them.
  const most = Math.min(tight ? (scale >= 1.4 || screen < 700 ? 64 : 88) : max, screen * 0.133), note = tight ? big : scale;
  const icons = width >= 340 && scale < 1.3;
  const caption = Math.max(`${w.left} ${w.of(all)}`.length, w.check.length) * 7.6 * note + space.xs;
  const button = Math.max(size.button * 1.4, Math.max(w.start.length, w.stop.length, w.again.length) * 11 * scale + space.lg * 2 + (icons ? size.icon + space.sm : 0));
  const aside = Math.ceil(Math.max(button, caption)), beside = width - aside - space.md;
  const under = !tight && figureSize(all, beside, most * big) < Math.min(60, most * 0.72) * big;
  const room = under ? width : beside;
  const line = Math.round(figureSize(all, room, most * big) * 1.2);

  const words = state === "done" ? `${w.up}. ${w.check}` : state === "running" ? `${spoken(left, lang)} ${w.left}, ${w.of(spoken(total, lang))}` : `${w.ready}, ${spoken(total, lang)}, not started`;
  const text = state === "done" ? "onPrimary" : "ink";
  const says = (
    <Txt type="small" color={state === "done" ? "onPrimary" : "muted"} tabular maxFontSizeMultiplier={tight ? 1.3 : undefined} style={under ? { flex: 1 } : { paddingLeft: space.xs }}>
      {state === "done" ? w.check : state === "running" ? <><Txt type="smallStrong" color="ink" maxFontSizeMultiplier={tight ? 1.3 : undefined}>{w.left}</Txt>{` ${w.of(all)}`}</> : w.ready}
    </Txt>
  );
  const press = state === "running"
    ? <Button label={label} kind="soft" icon={icons ? "stop" : undefined} haptic="stop" onPress={onStop} accessibilityLabel="Stop the timer" style={{ minWidth: button }} />
    : (
      <Button
        label={label} kind={state === "done" ? "soft" : "primary"} icon={icons ? (state === "done" ? "refresh" : "play") : undefined} haptic="start" onPress={onStart}
        accessibilityLabel={state === "done" ? "Start the timer again" : "Start the timer"} style={{ minWidth: button }}
      />
    );
  return (
    <View style={[side, { paddingTop: space.sm, paddingBottom: under ? space.md : space.xs }]}>
      {state === "done" && <Up ringing={ringing} />}
      <View style={{ width, alignSelf: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View accessible accessibilityRole="timer" accessibilityLabel={words} style={{ width: room, minHeight: Math.max(line, under ? 0 : size.button + 24 * scale), justifyContent: "center" }}>
            {state === "done"
              ? <Display heading={false} max={(line * 0.42) / big} min={(line * (under ? 0.3 : 0.42)) / big} color={text}>{w.up}</Display>
              : <Figure width={room} max={most} longest={all} color={text}>{formatTimer(state === "running" ? left : total)}</Figure>}
          </View>
          {!under && <View style={{ width: aside, gap: space.xs }}>{says}{press}</View>}
        </View>
        {under && <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>{says}{press}</View>}
      </View>
    </View>
  );
}

/**
 * Time is up. The colour of the main button runs across the whole screen under the picture and light climbs into it: seen from the other
 * side of the kitchen, and nothing jumps. It breathes for as long as the phone rings, and rests at the first touch.
 */
function Up({ ringing }: { ringing: boolean }) {
  const p = usePalette(), still = useStill();
  // On a dark page a pale light turns grey.
  const light = useLook().scheme === "dark" ? p.accent : p.barHigh;
  const run = useSharedValue(still || !ringing ? 1 : 0), glow = useSharedValue(0);
  useEffect(() => { if (run.value < 1) run.value = ease(1, motion.moment); }, [run]);
  useEffect(() => {
    glow.value = still ? (ringing ? 1 : 0)
      : ringing ? withDelay(motion.arrive, withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0, { duration: 1000 })), -1))
        : withTiming(0, { duration: motion.arrive });
  }, [ringing, still, glow]);
  const across = useAnimatedStyle(() => ({ transform: [{ translateX: `${(run.value - 1) * 100}%` }] }));
  const breath = useAnimatedStyle(() => ({ opacity: glow.value * 0.2 }));
  const climb = useAnimatedStyle(() => ({ opacity: run.value * 0.35 + glow.value * 0.4 }));
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, bottom: "100%", height: 190, backgroundImage: `linear-gradient(to top, ${light}, ${clear(light)})` }, climb]} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
        <Animated.View style={[StyleSheet.absoluteFill, across]}><Paint radius={0} /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.barHigh }, breath]} />
      </View>
    </>
  );
}
