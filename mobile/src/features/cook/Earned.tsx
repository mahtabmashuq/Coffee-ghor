import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useDerivedValue, useSharedValue, withDelay } from "react-native-reanimated";

import { BadgeArt } from "@/features/learn/BadgeArt";
import { aAn, LEVELS, type Badge as BadgeInfo, type Stats } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { useLook } from "@/look";
import { ease, motion, space, widthOf } from "@/theme";
import { Bar, Figure, figureSize, Icon, Txt, useTextScale } from "@/ui";
import { sink } from "@/ui/Display";

export type Win = { gained: number; from: Stats; up: boolean; badges: BadgeInfo[]; lines: { text: string; xp: number }[] };

const level = (s: Stats): number => (s.to ? (s.xp - s.from) / (s.to - s.from) : 1);
/** The number starts while the picture is still coming up, so nobody waits for it. */
const { wait: WAIT, count: COUNT, rest: REST } = motion.finish;

/**
 * What the drink earned, as large as the timer was, and how close the next level is. The new part of the line glows, then settles.
 * `win` is null when the app was closed since: then it only says where you are.
 */
export function Earned({ win, now, width }: { win: Win | null; now: Stats; width: number }) {
  const inside = useLook().finish === "inside", reduced = useStill(), scale = useTextScale();
  const start = !win ? level(now) : win.from.li !== now.li ? 0 : level(win.from), target = level(now);
  const all = useSharedValue(reduced ? target : start), settled = useSharedValue(reduced ? target : start);
  const fresh = useDerivedValue(() => Math.max(0, all.value - settled.value));
  useEffect(() => {
    if (reduced) { all.value = target; settled.value = target; return; }
    all.value = withDelay(WAIT, ease(target, COUNT));
    settled.value = withDelay(WAIT + COUNT + REST, ease(target, motion.moment));
  }, [target, reduced, all, settled]);
  const count = useCount(win?.gained ?? 0, reduced);

  // XP beside the level, or over it when the words are large. The size is chosen once for the largest number it will show.
  const longest = `+${win?.gained ?? 0}`, beside = width >= 300 * Math.min(1.5, scale), most = inside ? 100 : 56, big = Math.min(1.3, scale);
  const points = figureSize(longest, beside ? width - 176 : width - 80, most * big), figure = Math.ceil(widthOf(longest, points)) + 4;
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: beside ? "row" : "column", alignItems: beside ? (inside ? "flex-end" : "center") : "flex-start", justifyContent: "space-between", columnGap: space.lg }}>
        {win && (
          <View accessible accessibilityLabel={`${win.gained} XP earned`} style={{ flexDirection: "row", alignItems: "flex-end", gap: space.sm }}>
            <Figure width={figure} max={most} longest={longest} color={inside ? "ink" : "accent"}>{`+${count}`}</Figure>
            {/* On the same line as the figures, which stand a quarter of their size above the foot of their box. */}
            <Txt type="title" heading={false} color="accent" style={{ marginBottom: Math.round(points * 0.23 - 7 * big), transform: [{ translateY: sink(28 * big, 36 * big) }] }} maxFontSizeMultiplier={1.3}>XP</Txt>
          </View>
        )}
        <View style={{ flexShrink: 1, paddingBottom: beside && inside ? Math.round(points * 0.16) : 0 }}>
          <Txt type="strong" align={beside && inside && win ? "right" : "left"}>{now.level}</Txt>
          <Txt type="small" color="muted" tabular align={beside && inside && win ? "right" : "left"}>{now.to ? `${now.to - now.xp} XP to ${now.nextName}` : `${now.xp} XP, the top level`}</Txt>
        </View>
      </View>
      <Bar progress={all} earned={fresh} />
      {win?.up && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
          <Icon name={now.li >= LEVELS.length - 1 ? "trophy" : "medal"} color="accent" />
          <Txt type="strong" style={{ flexShrink: 1 }}>{`Level up. You're now ${aAn(now.level)}!`}</Txt>
        </View>
      )}
      {win?.badges.map((b) => (
        <View key={b.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.xs }}>
          <BadgeArt id={b.id} earned size={56} />
          <View style={{ flex: 1 }}>
            <Txt type="strong">{`New badge: ${b.name}`}</Txt>
            <Txt type="small" color="muted">{b.desc}</Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Where the XP came from, for the end of the page. */
export function EarnedLines({ lines }: { lines: Win["lines"] }) {
  return (
    <View style={{ gap: space.xs }}>
      <Txt type="strong">How you earned it</Txt>
      {lines.map((l) => (
        <View key={l.text} accessible accessibilityLabel={`${l.text}, ${l.xp} XP`} style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
          <Txt color="muted" style={{ flexShrink: 1 }}>{l.text}</Txt>
          <Txt color="muted" tabular>{`+${l.xp}`}</Txt>
        </View>
      ))}
    </View>
  );
}

/** Counts up with the line, from where it was: first from nothing, then on when a rating adds to it. */
function useCount(to: number, reduced: boolean): number {
  const [shown, setShown] = useState(reduced ? to : 0);
  const now = useRef(shown), counted = useRef(false);
  useEffect(() => {
    const from = now.current;
    const put = (n: number) => { now.current = n; setShown(n); };
    if (reduced || from === to) { put(to); return; }
    let frame = 0;
    const began = Date.now() + (counted.current ? 200 : WAIT);
    const tick = () => {
      const t = Math.min(1, Math.max(0, (Date.now() - began) / COUNT));
      put(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick); else counted.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, reduced]);
  return shown;
}
