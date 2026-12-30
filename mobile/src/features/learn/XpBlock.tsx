import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { LEVELS, type Stats } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { motion, size, space, widthOf } from "@/theme";
import { Bar, Figure, Icon, Press, Txt, figureSize, useTextScale } from "@/ui";
import { toNextLevel } from "./words.ts";

/** How far through this level `xp` is, 0 to 1. */
const share = (s: Stats, xp: number): number => (s.to ? Math.min(1, Math.max(0, (xp - s.from) / (s.to - s.from))) : 1);

/** XP and the level, the way Finish shows them: one big number, the words beside it, and a line of light under both. It opens how XP works. */
export function XpBlock({ s }: { s: Stats }) {
  // XP earned on another screen glows when you come back, then settles.
  const [seen, setSeen] = useState(s.xp);
  useFocusEffect(useCallback(() => {
    if (seen === s.xp) return;
    const id = setTimeout(() => setSeen(s.xp), motion.moment);
    return () => clearTimeout(id);
  }, [seen, s.xp]));
  const { width: window } = useWindowDimensions(), scale = useTextScale();
  const column = Math.min(window, size.maxWidth) - size.gutter * 2, xp = String(s.xp);
  // The level stands beside the number while its longest word fits there, and under it when not.
  const beside = column >= 260 * scale;
  const points = figureSize(xp, beside ? column * 0.5 : column - 64 * scale, 92 * Math.min(1.3, scale));
  const wide = Math.ceil(widthOf(xp, points)) + space.xs;
  return (
    <Press
      onPress={() => openPage("/xp")} feedback="row" haptic="none"
      accessibilityLabel={`${s.xp} XP. ${s.level}, level ${s.li + 1} of ${LEVELS.length}. ${toNextLevel(s)}. How XP works`}
      style={{ gap: space.md, paddingVertical: space.sm }}
    >
      <View style={{ flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "stretch", gap: beside ? space.md : 0 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <Figure max={92} width={beside ? column * 0.5 : column - 64 * scale} style={{ width: wide }}>{xp}</Figure>
          <Txt type="section" heading={false} color="accent" style={{ paddingBottom: Math.round(points * 0.16) }}>XP</Txt>
        </View>
        <Txt type="section" heading={false} align={beside ? "right" : "left"} style={{ flex: beside ? 1 : undefined }}>{s.level}</Txt>
      </View>
      <Bar progress={share(s, s.xp)} earned={Math.max(0, share(s, s.xp) - share(s, seen))} height={8} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space.md, rowGap: space.xs }}>
        <Txt color="muted" style={{ flexShrink: 1 }}>{toNextLevel(s)}</Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
          <Txt type="strong">How XP works</Txt>
          <Icon name="next" size={18} color="muted" />
        </View>
      </View>
    </Press>
  );
}
