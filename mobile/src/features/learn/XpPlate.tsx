import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { LEVELS, levelPct, type Stats } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { motion, radius, size, space, usePalette } from "@/theme";
import { Icon, Plate, Press, Txt } from "@/ui";
import { toNextLevel } from "./words.ts";

/** How far through this level `xp` is, 0 to 1. */
const share = (s: Stats, xp: number): number => (s.to ? Math.min(1, Math.max(0, (xp - s.from) / (s.to - s.from))) : 1);

export function XpPlate({ s }: { s: Stats }) {
  const p = usePalette();
  // XP earned on another screen is marigold when you come back, then settles to blue.
  const [seen, setSeen] = useState(s.xp);
  useFocusEffect(useCallback(() => {
    if (seen === s.xp) return;
    const id = setTimeout(() => setSeen(s.xp), motion.moment);
    return () => clearTimeout(id);
  }, [seen, s.xp]));
  return (
    <Plate progress={levelPct(s) / 100} earned={Math.max(0, share(s, s.xp) - share(s, seen))} style={{ padding: 0 }}>
      <View style={{ padding: space.lg, gap: space.md }}>
        <View>
          <Txt type="title" heading>{s.level}</Txt>
          <Txt color="muted">{`Level ${s.li + 1} of ${LEVELS.length}`}</Txt>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space.md }}>
          <Txt type="strong" tabular>{`${s.xp} XP`}</Txt>
          <Txt tabular>{toNextLevel(s)}</Txt>
        </View>
      </View>
      <View style={{ height: 2, marginHorizontal: space.lg, backgroundColor: p.line }} />
      <Press
        onPress={() => openPage("/xp")} haptic="select" accessibilityLabel="How XP works"
        style={{ minHeight: size.touch + space.xs, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.control }}
      >
        <View style={{ flex: 1 }}><Txt type="strong" color="primary">How XP works</Txt></View>
        <Icon name="next" size={20} color="muted" />
      </Press>
    </Plate>
  );
}
