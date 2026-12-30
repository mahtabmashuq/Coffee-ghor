import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { earned, freshBadges, markBadgesSeen, nextMove, stats, unrated, type BadgeId } from "@/core/index.ts";
import { Badges } from "@/features/learn/Badges";
import { Drinks } from "@/features/learn/Drinks";
import { Intro } from "@/features/learn/Intro";
import { NextMove } from "@/features/learn/NextMove";
import { Topics } from "@/features/learn/Topics";
import { XpPlate } from "@/features/learn/XpPlate";
import { summary } from "@/features/learn/words.ts";
import { act, getState, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Screen, Txt } from "@/ui";

export default function Learn() {
  const S = useAppState();
  const [fresh, setFresh] = useState<BadgeId[]>([]);
  // Read once each time Learn opens, then noted as seen. The list on screen stays until the next visit.
  useFocusEffect(useCallback(() => {
    setFresh(freshBadges(getState()));
    act(markBadgesSeen);
  }, []));

  const s = stats(S), todo = unrated(S), move = nextMove(S);
  // A single drink waiting is already the button above, so it stays in the recent list.
  const waiting = todo.length > 1 ? todo.slice(0, 10) : [];
  const recent = S.log.slice(-5).reverse().filter((x) => !waiting.includes(x));
  return (
    <Screen contentStyle={{ gap: space.xl }}>
      <View style={{ gap: space.xs }}>
        <Txt type="title">Learn</Txt>
        <Txt color="muted">{summary(s)}</Txt>
      </View>
      <XpPlate s={s} />
      <NextMove move={move} />
      {!S.seenLearn && <Intro />}
      {waiting.length > 0 && (
        <Drinks title="Waiting for your rating" note={todo.length > waiting.length ? `${todo.length} drinks. These are the newest ${waiting.length}.` : undefined} entries={waiting} />
      )}
      <Topics S={S} />
      <Badges got={earned(S, Date.now(), s)} fresh={fresh} />
      {recent.length > 0 && <Drinks title="Recent drinks" entries={recent} />}
    </Screen>
  );
}
