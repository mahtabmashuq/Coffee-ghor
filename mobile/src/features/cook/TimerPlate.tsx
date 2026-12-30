import { View } from "react-native";
import type { SharedValue } from "react-native-reanimated";

import { formatTimer, type Lang } from "@/core/index.ts";
import { size, space, type } from "@/theme";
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
  const figures = (formatTimer(total).length - 0.5) * type.timer.fontSize * 0.6 * big;
  const inLine = figures + space.sm + Math.max(w.left.length * 9, of.length * 8) * scale <= free;
  const large = figures <= free;
  const fits = (words: string, points: number) => words.length * points * 0.5 * scale <= free;
  const under = state === "done" ? w.check : state === "running" ? `${w.left} ${of}` : w.timer;
  // At the largest text there is no room for the total beside the button. It is still read out.
  const short = fits(under, 15) ? under : state === "running" ? w.left : "";
  const height = inLine ? Math.max(size.button, type.timer.lineHeight * big) : (large ? type.timer : type.title).lineHeight * big + type.small.lineHeight * scale;

  const beside = inLine && state !== "done";
  const words = state === "done" ? `${w.up}. ${w.check}` : state === "running" ? `${spoken(left)} ${w.left}, ${w.of(spoken(total))}` : `Timer, ${spoken(total)}, not started`;
  return (
    <Plate progress={progress} style={{ paddingVertical: space.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <View
          accessible accessibilityRole="timer" accessibilityLabel={words}
          style={{ flex: 1, minHeight: height, justifyContent: beside ? "flex-start" : "center", flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "flex-start", columnGap: space.sm }}
        >
          {state === "done"
            ? <Txt type="title" heading={false} numberOfLines={1}>{w.up.length * type.title.fontSize * 0.54 * big <= free ? w.up : w.done}</Txt>
            : <Txt type={large ? "timer" : "title"} heading={false} tabular numberOfLines={1}>{time}</Txt>}
          {beside ? (
            <View>
              <Txt type="strong">{state === "running" ? w.left : w.timer}</Txt>
              {state === "running" && <Txt type="small" color="muted" tabular>{of}</Txt>}
            </View>
          ) : short !== "" && <Txt type="small" color="muted" tabular>{short}</Txt>}
        </View>
        {state === "running" ? (
          <Button label={label} kind="soft" icon={scale < 1.5 ? "stop" : undefined} onPress={onStop} accessibilityLabel="Stop the timer" style={{ minWidth: 0 }} />
        ) : (
          <Button
            label={label} kind={state === "done" ? "soft" : "primary"} icon={scale < 1.5 ? (state === "done" ? "refresh" : "play") : undefined} onPress={onStart}
            accessibilityLabel={state === "done" ? "Start the timer again" : "Start the timer"} style={{ minWidth: 0 }}
          />
        )}
      </View>
    </Plate>
  );
}
