import { useEffect, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { Easing, useDerivedValue, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { Badge } from "@/brand/Badge";
import { aAn, LEVELS, type Badge as BadgeInfo, type Stats } from "@/core/index.ts";
import { motion, radius, space, usePalette } from "@/theme";
import { Icon, Plate, Tag, Txt, useTextScale } from "@/ui";

const level = (s: Stats): number => (s.to ? (s.xp - s.from) / (s.to - s.from) : 1);
const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** The number starts while the drink is pouring, so nobody waits for it. */
const WAIT = 700, COUNT = 900, REST = 1200;

type XpPlateProps = {
  /** Null when the app was closed since: then the plate only says where you are. */
  win: { gained: number; from: Stats; up: boolean; badges: BadgeInfo[]; lines: { text: string; xp: number }[] } | null;
  now: Stats;
};

/** What the drink earned. The gold part of the rim is new, and settles to brown. */
export function XpPlate({ win, now }: XpPlateProps) {
  const p = usePalette();
  const reduced = useReducedMotion();
  // Too narrow for the number and the level side by side: the level goes under it, from the same left edge.
  const { width } = useWindowDimensions(), scale = useTextScale();
  const beside = !!win && width >= 360 * scale;
  const start = !win ? level(now) : win.from.li !== now.li ? 0 : level(win.from);
  const target = level(now);
  const all = useSharedValue(reduced ? target : start), settled = useSharedValue(start);
  const earned = useDerivedValue(() => Math.max(0, all.value - settled.value));
  useEffect(() => {
    if (reduced) { all.value = target; return; }
    all.value = withDelay(WAIT, withTiming(target, { duration: COUNT, easing: ease }));
    settled.value = withDelay(WAIT + COUNT + REST, withTiming(target, { duration: motion.moment, easing: ease }));
  }, [target, reduced, all, settled]);
  const count = useCount(win?.gained ?? 0, reduced);

  return (
    <Plate progress={all} earned={earned} style={{ gap: space.md }}>
      {win?.up && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, borderRadius: radius.tag, backgroundColor: p.reward, padding: space.md }}>
          <Icon name={now.li >= LEVELS.length - 1 ? "trophy" : "medal"} color="onReward" />
          <Txt type="strong" color="onReward" style={{ flexShrink: 1 }}>{`Level up. You're now ${aAn(now.level)}!`}</Txt>
        </View>
      )}
      <View style={{ flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "flex-start", justifyContent: "space-between", columnGap: space.lg }}>
        {win && (
          <View accessible accessibilityLabel={`${win.gained} XP earned`} style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
            <Txt type="xp" heading={false} tabular>{`+${count}`}</Txt>
            <Tag style={{ alignSelf: "center" }}>XP</Tag>
          </View>
        )}
        <View style={{ flexShrink: 1, alignItems: beside ? "flex-end" : "flex-start" }}>
          <Txt type="strong" align={beside ? "right" : "left"}>{now.level}</Txt>
          <Txt type="small" color="muted" tabular align={beside ? "right" : "left"}>{now.to ? `${now.to - now.xp} XP to ${now.nextName}` : `${now.xp} XP, the top level`}</Txt>
        </View>
      </View>
      {win && (
        <View style={{ gap: space.sm, borderTopWidth: 2, borderTopColor: p.line, paddingTop: space.md }}>
          {win.lines.map((l) => (
            <View key={l.text} accessible accessibilityLabel={`${l.text}, ${l.xp} XP`} style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
              <Txt style={{ flexShrink: 1 }}>{l.text}</Txt>
              <Txt type="strong" tabular>{`+${l.xp}`}</Txt>
            </View>
          ))}
          {win.badges.map((b) => (
            <View key={b.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.xs }}>
              <Badge id={b.id} earned />
              <View style={{ flex: 1 }}>
                <Txt type="strong">{`New badge: ${b.name}`}</Txt>
                <Txt type="small" color="muted">{b.desc}</Txt>
              </View>
            </View>
          ))}
        </View>
      )}
    </Plate>
  );
}

/** Counts up once, together with the rim. Later changes, such as a rating, just show. */
function useCount(to: number, reduced: boolean): number {
  const [shown, setShown] = useState(reduced ? to : 0);
  const [counted, setCounted] = useState(reduced);
  useEffect(() => {
    if (counted) return;
    let frame = 0;
    const began = Date.now() + WAIT;
    const tick = () => {
      const t = Math.min(1, Math.max(0, (Date.now() - began) / COUNT));
      setShown(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick); else setCounted(true);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, counted]);
  return counted ? to : shown;
}
