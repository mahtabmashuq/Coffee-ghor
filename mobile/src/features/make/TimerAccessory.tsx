import { NativeTabs } from "expo-router/native-tabs";

import { recipeById, type DrinkId } from "@/core/index.ts";
import { spoken, timerWords } from "@/features/cook/words";
import { openPot } from "@/features/LiveTimer";
import { useAppState } from "@/store/store";
import { corner, space, usePalette } from "@/theme";
import { mmss } from "@/timer/clock";
import { useTimer } from "@/timer/TimerProvider";
import { Icon, Press, Txt } from "@/ui";

/**
 * The running timer above the tab bar. In (tabs)/_layout, as a direct child of <NativeTabs>:
 *
 *   {TIMER_IN_BAR && timer && <NativeTabs.BottomAccessory><TimerAccessory /></NativeTabs.BottomAccessory>}
 *
 * TIMER_IN_BAR is in features/LiveTimer, and `timer` comes from useFreshTimer(), which does not change with the seconds.
 * The system draws this twice, once for each place it can be in, and draws the glass behind it: so no state here.
 * That glass turns light or dark with whatever scrolls under it, and our words cannot follow it. So they stand on a strip of their own,
 * inside the glass: a pot on the flame has to be read at a glance.
 */
export function TimerAccessory() {
  const place = NativeTabs.BottomAccessory.usePlacement();
  const { timer, left, done } = useTimer();
  const S = useAppState(), p = usePalette();
  if (!timer) return null;
  const w = timerWords(S.lang), { name } = recipeById(timer.drink as DrinkId);
  const small = place === "inline", color = done ? "primary" : "ink";
  return (
    <Press
      haptic="none" feedback="dim" onPress={() => openPot(timer)} accessibilityHint="Opens that step"
      accessibilityLabel={done ? `${name}: ${w.up.toLowerCase()}. ${w.check}.` : `${name} ${w.timer}, ${spoken(left, S.lang)} ${w.left}`}
      style={{ flex: 1, margin: small ? 0 : 4, ...corner(999), backgroundColor: p.surface, flexDirection: "row", alignItems: "center", justifyContent: small ? "center" : "flex-start", gap: space.sm, paddingHorizontal: space.lg }}
    >
      {!small && <Icon name="clock" size={20} color={color} />}
      {!small && <Txt type="strong" color={color} numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ flex: 1 }}>{done ? `${name}: ${w.up.toLowerCase()}` : name}</Txt>}
      {!(done && !small) && <Txt type={small ? "strong" : "section"} heading={false} color={color} tabular numberOfLines={1} maxFontSizeMultiplier={1.3}>{done ? w.done : mmss(left)}</Txt>}
      {!small && <Icon name="next" size={20} color={color} />}
    </Press>
  );
}
