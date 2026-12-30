import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { earned, freshBadges, markBadgesSeen, nextMove, stats, unrated, type BadgeId } from "@/core/index.ts";
import { Badges } from "@/features/learn/Badges";
import { Drinks } from "@/features/learn/Drinks";
import { Intro } from "@/features/learn/Intro";
import { NextMove } from "@/features/learn/NextMove";
import { Topics } from "@/features/learn/Topics";
import { XpBlock } from "@/features/learn/XpBlock";
import { summary } from "@/features/learn/words.ts";
import { TabPage } from "@/features/pantry/TabPage";
import { act, getState, useAppState } from "@/store/store";
import { Txt } from "@/ui";

export default function Learn() {
  const S = useAppState();
  const [fresh, setFresh] = useState<BadgeId[]>([]);
  // Read once each time Learn opens, then noted as seen. The list on screen stays until the next visit.
  useFocusEffect(useCallback(() => {
    setFresh(freshBadges(getState()));
    act(markBadgesSeen);
  }, []));

  const s = stats(S), todo = unrated(S), move = nextMove(S);
  // A single drink waiting is already the next move, so it stays in the recent list.
  const waiting = todo.length > 1 ? todo.slice(0, 10) : [];
  const recent = S.log.slice(-5).reverse().filter((x) => !waiting.includes(x));
  return (
    <TabPage title="Learn" art="learn" words={<Txt type="step">{summary(s)}</Txt>}>
      <XpBlock s={s} />
      <NextMove move={move} />
      {!S.seenLearn && <Intro />}
      {waiting.length > 0 && (
        <Drinks title="Waiting for your rating" note={todo.length > waiting.length ? `${todo.length} drinks. These are the newest ${waiting.length}.` : undefined} entries={waiting} />
      )}
      <Topics S={S} />
      {recent.length > 0 && <Drinks title="Recent drinks" entries={recent} />}
      <Badges got={earned(S, Date.now(), s)} fresh={fresh} />
    </TabPage>
  );
}
