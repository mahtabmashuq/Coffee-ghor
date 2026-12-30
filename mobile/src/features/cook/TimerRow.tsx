import { View } from "react-native";

import { formatTimer, type Lang } from "@/core/index.ts";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Button, Icon, IconButton, Press, Txt, useTextScale } from "@/ui";
import { spoken, timerWords } from "./words";

type TimerRowProps = {
  left: number;
  done: boolean;
  /** The step, or the drink and the step, that the timer belongs to. */
  place: string;
  lang: Lang;
  /** The width there is. */
  width: number;
  /** The pot has been taken off by now, so stopping says that in words. */
  potOff: boolean;
  /** Leave it out for a pot from before the drink was started over: there is no step to go to. */
  onOpen?: () => void;
  onStop: () => void;
};

/** A timer that belongs to another step. Tapping it goes there. */
export function TimerRow({ left, done, place, lang, width, potOff, onOpen, onStop }: TimerRowProps) {
  const p = usePalette();
  const w = timerWords(lang), large = useTextScale() >= 1.5, under = potOff && (width < 340 || large);
  const text = done ? "onPrimary" : "ink";
  return (
    <View style={{ flexDirection: under ? "column" : "row", alignItems: under ? "stretch" : "center", gap: space.sm }}>
      <Press
        haptic="none" feedback={onOpen ? "button" : "none"} accessibilityRole={onOpen ? "button" : "text"} onPress={onOpen} accessibilityLabel={`${done ? w.up : `${spoken(left, lang)} ${w.left}`}, ${place}`} accessibilityHint={onOpen && "Goes to that step"}
        style={{ flexGrow: 1, flexShrink: 1, minHeight: size.touch + space.xs, flexDirection: "row", alignItems: "center", gap: space.md, ...corner(radius.tile), overflow: "hidden", paddingHorizontal: space.lg, paddingVertical: space.xs, backgroundColor: done ? p.primary : p.soft }}
      >
        <Icon name="clock" size={20} color={text} />
        <View style={{ flex: 1 }}>
          <Txt type="strong" color={text} tabular maxFontSizeMultiplier={1.5}>{done ? w.up : `${formatTimer(left)} ${w.left}`}</Txt>
          <Txt type="small" color={done ? "onPrimary" : "muted"} maxFontSizeMultiplier={1.5}>{place}</Txt>
        </View>
      </Press>
      {potOff
        ? <Button label={w.off} accessibilityLabel={w.offSays} icon={(under && !(large && width < 300)) || width >= 420 ? "check" : undefined} kind="soft" haptic="stop" onPress={onStop} style={{ minWidth: 0, minHeight: size.touch + space.xs }} />
        : <IconButton icon="x" label="Stop that timer" kind="soft" haptic="stop" onPress={onStop} />}
    </View>
  );
}

/** Next was pressed on the pot's own step and nothing is timing it. Asked once, on the step after. */
export function ForgotRow({ seconds, lang, onStart }: { seconds: number; lang: Lang; onStart: () => void }) {
  const w = timerWords(lang);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space.md, rowGap: space.sm }}>
      <Txt type="strong" style={{ flexGrow: 1, flexShrink: 1, flexBasis: 130 }}>{w.forgot}</Txt>
      <Button label={`${w.start} ${formatTimer(seconds)}`} accessibilityLabel={w.timePot(Math.round(seconds / 60))} kind="soft" icon="play" haptic="start" onPress={onStart} style={{ minHeight: size.touch + space.xs }} />
    </View>
  );
}
