import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from "react-native-reanimated";

import { formatTimer, type Lang } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { corner, ease, motion, radius, size, space, type, usePalette } from "@/theme";
import { Button, Plate, Txt, useTextScale } from "@/ui";
import { spoken, timerWords } from "./words";

export type TimerPlateProps = {
  /** Length of the step's timer in seconds. */
  total: number;
  state: "ready" | "running" | "done";
  left: number;
  /** Drives the scene above as well. */
  progress: SharedValue<number>;
  lang: Lang;
  /** Width of the plate, to choose a layout that fits it. */
  width: number;
  onStart: () => void;
  onStop: () => void;
};

export function TimerPlate({ total, state, left, progress, lang, width, onStart, onStop }: TimerPlateProps) {
  const scale = useTextScale();
  const w = timerWords(lang);
  const time = formatTimer(state === "running" ? left : total);
  const of = w.of(formatTimer(total));
  const label = state === "done" ? w.again : state === "running" ? w.stop : w.start;

  // One layout for all three states, so starting or stopping never moves the button or the words below.
  // Young Serif figures are about 0.6 of the type size wide and the colon half that. Reading text is about half its size.
  const big = Math.min(1.3, scale), room = width - (size.rim + space.md) * 2;
  const button = Math.max(w.start.length, w.stop.length, w.again.length) * 11 * scale + space.lg * 2 + (scale < 1.5 ? 24 * scale + space.sm : 0);
  const free = room - button - space.md;
  const figures = (formatTimer(total).length - 0.5) * type.figure.fontSize * 0.6 * big;
  const inLine = figures + space.sm + Math.max(w.left.length * 9, of.length * 8) * scale <= free;
  const large = figures <= free;
  const fits = (words: string, points: number) => words.length * points * 0.5 * scale <= free;
  const under = state === "done" ? w.check : state === "running" ? `${w.left} ${of}` : w.timer;
  // At the largest text there is no room for the total beside the button. It is still read out.
  const short = fits(under, 15) ? under : state === "running" ? w.left : "";
  const height = inLine ? Math.max(size.button, type.figure.lineHeight * big) : (large ? type.figure : type.title).lineHeight * big + type.small.lineHeight * scale;

  const beside = inLine && state !== "done";
  const words = state === "done" ? `${w.up}. ${w.check}` : state === "running" ? `${spoken(left)} ${w.left}, ${w.of(spoken(total))}` : `Timer, ${spoken(total)}, not started`;
  return (
    <Plate progress={progress} style={{ paddingVertical: space.sm }}>
      {state === "done" && <Up />}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <View
          accessible accessibilityRole="timer" accessibilityLabel={words}
          style={{ flex: 1, minHeight: height, justifyContent: beside ? "flex-start" : "center", flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "flex-start", columnGap: space.sm }}
        >
          {state === "done"
            ? <Txt type="title" maxFontSizeMultiplier={1.3} color="onPrimary" heading={false} numberOfLines={1}>{w.up.length * type.title.fontSize * 0.54 * big <= free ? w.up : w.done}</Txt>
            : <Txt type={large ? "figure" : "title"} maxFontSizeMultiplier={1.3} heading={false} tabular numberOfLines={1}>{time}</Txt>}
          {beside ? (
            <View>
              <Txt type="strong">{state === "running" ? w.left : w.timer}</Txt>
              {state === "running" && <Txt type="small" color="muted" tabular>{of}</Txt>}
            </View>
          ) : short !== "" && <Txt type="small" color={state === "done" ? "onPrimary" : "muted"} tabular>{short}</Txt>}
        </View>
        {state === "running" ? (
          <Button label={label} kind="soft" icon={scale < 1.5 ? "stop" : undefined} haptic="stop" onPress={onStop} accessibilityLabel="Stop the timer" style={{ minWidth: 0 }} />
        ) : (
          <Button
            label={label} kind={state === "done" ? "soft" : "primary"} icon={scale < 1.5 ? (state === "done" ? "refresh" : "play") : undefined} haptic="start" onPress={onStart}
            accessibilityLabel={state === "done" ? "Start the timer again" : "Start the timer"} style={{ minWidth: 0 }}
          />
        )}
      </View>
    </Plate>
  );
}

/** Time is up: espresso runs across the plate, then it glows three times. Seen from the other side of the kitchen. */
function Up() {
  const p = usePalette();
  const reduced = useStill();
  const run = useSharedValue(reduced ? 1 : 0), glow = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    run.value = ease(1, motion.arrive);
    glow.value = withDelay(motion.arrive, withRepeat(withSequence(withTiming(0.22, { duration: 450 }), withTiming(0, { duration: 650 })), 3));
  }, [reduced, run, glow]);
  const across = useAnimatedStyle(() => ({ transform: [{ translateX: `${(run.value - 1) * 100}%` }] }));
  const light = useAnimatedStyle(() => ({ opacity: glow.value }));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden", ...corner(radius.plateIn) }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.primary }, across]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.onPrimary }, light]} />
    </View>
  );
}
