import { router, useIsFocused } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { View, type ScrollView } from "react-native";

import { Wordmark } from "@/brand/Wordmark";
import { recipeById, special, stats, type State } from "@/core/index.ts";
import { Drinks, type Kind } from "@/features/make/Drinks";
import { Special } from "@/features/make/Special";
import { useNow } from "@/features/make/useNow";
import { Waiting, partWay } from "@/features/make/Waiting";
import { drinkStatus, streakWords } from "@/features/make/words";
import { useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, Notice, Screen, Segmented, Txt } from "@/ui";

const KINDS = [{ value: "hot", label: "Hot" }, { value: "cold", label: "Cold" }, { value: "frappes", label: "Frappes" }] as const;

export default function Make() {
  const S = useAppState();
  const now = useNow();
  const [kind, setKind] = useState<Kind>("hot");
  // Coming back from a recipe that is now part way: the row that resumes it is at the top, so start there.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const cooking = partWay(S) ? S.drink : null;
  const shown = useRef(cooking), focused = useIsFocused();
  useEffect(() => {
    if (!focused || shown.current === cooking) return;
    shown.current = cooking;
    if (!cooking) return;
    const id = requestAnimationFrame(() => scroll.current?.scrollTo({ y: 0, animated: false }));
    return () => cancelAnimationFrame(id);
  }, [cooking, focused]);
  return (
    <Screen
      scrollRef={scroll}
      header={<View style={{ minHeight: 56, justifyContent: "center" }}><Wordmark size={24} heading /></View>}
      contentStyle={{ gap: space.lg }}
    >
      <Txt style={{ marginTop: -space.sm }}>{streakWords(S, now)}</Txt>
      <Waiting S={S} now={now} />
      {special(S, now) ? <Special S={S} now={now} /> : (
        <Notice kind="tip" title="Nothing on the menu yet" text="Tick what you have in the kitchen, and the app shows what you can make.">
          <Button kind="soft" label="Open Pantry" onPress={() => router.navigate("/pantry")} />
        </Notice>
      )}
      <Segmented label="Kind of drink" hideLabel options={KINDS} value={kind} onChange={setKind} />
      <RimNote S={S} now={now} />
      <Drinks S={S} kind={kind} />
    </Screen>
  );
}

/** Says what the rim means the first time one changes colour. The second drink takes it away. */
function RimNote({ S, now }: { S: State; now: number }) {
  if (stats(S, now).cups !== 1 || !S.log.length) return null;
  const r = recipeById(S.log[0].d);
  return drinkStatus(S, r).rim === "five"
    ? <Notice kind="tip" title={`Your ${r.name} has a gold rim`} text="Someone gave it five stars. A brown rim means you have made it." />
    : <Notice kind="tip" title={`Your ${r.name} has a brown rim now`} text="Brown means you have made it. Five stars turn it gold." />;
}
