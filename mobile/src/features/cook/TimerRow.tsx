import { View } from "react-native";

import { formatTimer, type Lang } from "@/core/index.ts";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Icon, IconButton, Press, Txt } from "@/ui";
import { spoken, timerWords } from "./words";

type TimerRowProps = {
  left: number;
  done: boolean;
  /** The step, or the drink and the step, that the timer belongs to. */
  place: string;
  lang: Lang;
  onOpen: () => void;
  onStop: () => void;
};

/** A timer that belongs to another step. Tapping it goes there. */
export function TimerRow({ left, done, place, lang, onOpen, onStop }: TimerRowProps) {
  const p = usePalette();
  const w = timerWords(lang);
  const text = done ? "onPrimary" : "ink";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
      <Press
        haptic="none" onPress={onOpen} accessibilityLabel={`${done ? w.up : `${spoken(left)} ${w.left}`}, ${place}`} accessibilityHint="Goes to that step"
        style={{ flex: 1, minHeight: size.touch, flexDirection: "row", alignItems: "center", gap: space.sm, ...corner(radius.touch), paddingHorizontal: space.md, paddingVertical: space.sm, backgroundColor: done ? p.primary : p.soft }}
      >
        <Icon name="clock" size={20} color={text} />
        <Txt type="strong" color={text} tabular maxFontSizeMultiplier={1.5}>{done ? w.up : `${formatTimer(left)} ${w.left}`}</Txt>
        <Txt type="small" color={text} numberOfLines={2} maxFontSizeMultiplier={1.5} style={{ flex: 1 }}>{place}</Txt>
        <Icon name="next" size={20} color={text} />
      </Press>
      <IconButton icon="x" label="Stop that timer" haptic="stop" onPress={onStop} />
    </View>
  );
}
