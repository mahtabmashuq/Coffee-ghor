import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { BackHandler, useWindowDimensions, View, type ScrollView } from "react-native";

import { entryXP, goView, makeAgain, plural, recipeById, selectDrink, stats, type LogEntry } from "@/core/index.ts";
import { Pour } from "@/drinks";
import { drinkOf } from "@/drinks/vessel";
import { RatingBlock, RatingButtons } from "@/features/rating/RatingBlock";
import { rimOf } from "@/features/rating/rim";
import { useRating } from "@/features/rating/useRating";
import { feel } from "@/lib/feel";
import { act, useAppState } from "@/store/store";
import { size, space } from "@/theme";
import { Button, ButtonRow, Header, Screen, Txt, useScreenInsets } from "@/ui";
import { winFor } from "./win";
import { XpPlate } from "./XpPlate";

/** The finish: the drink, what it earned, then each person's rating. */
export function DoneScreen({ entry }: { entry: LogEntry }) {
  const S = useAppState();
  const inset = useScreenInsets();
  const { width, height } = useWindowDimensions();
  const recipe = recipeById(entry.d);
  const rating = useRating(entry);
  const { saved, done, cur } = rating.draft;

  const [win] = useState(() => winFor(entry.t));
  const now = useMemo(() => stats(S), [S]);
  // A rating earns XP for the same drink, so it joins the list.
  const rated = win ? entryXP(entry) - entryXP(win.entry) : 0;
  const won = win && {
    gained: win.reward.gained + rated, from: win.reward.a, up: win.reward.up, badges: win.reward.badges,
    lines: rated > 0 ? [...win.lines, { text: "Rated it", xp: rated }] : win.lines,
  };

  const rim = rimOf(S, entry.d);
  const vessel = drinkOf(recipe).kind;
  const first = !!win?.lines.some((l) => l.xp === 30);
  const shelf = rim === "five" ? `Someone gave it five stars, so its ${vessel} has a gold rim on your shelf.`
    : first ? `Your first one. Its ${vessel} now has a brown rim on your shelf.` : null;

  // The chips, the next person and the advice all appear where the stars are: bring that into view.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const ask = useRef(0);
  const turn = `${saved} ${done.length} ${cur.rating > 0 && cur.rating < 5}`, seen = useRef(turn);
  useEffect(() => {
    if (seen.current === turn) return;
    seen.current = turn;
    // A frame later the new, longer content has its height.
    // "Pass the phone" shows at the top, so the question it is about stays below it.
    const air = done.length && !saved ? 72 : space.lg;
    const id = requestAnimationFrame(() => scroll.current?.scrollTo({ y: Math.max(0, ask.current - inset.top - air), animated: true }));
    return () => cancelAnimationFrame(id);
  }, [turn, inset.top, done.length, saved]);

  const home = useCallback(() => {
    act((s) => (s.view === "done" ? goView(s, "pick") : s));
    router.dismissTo("/");
  }, []);
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { home(); return true; });
    return () => sub.remove();
  }, [home]));
  const again = () => {
    if (rating.justMoved()) return;
    act((s) => makeAgain(selectDrink(s, entry.d)));
    router.dismissTo({ pathname: "/drink/[id]", params: { id: entry.d } });
  };

  const kitchen = { width, height: Math.round(inset.top + Math.min(320, Math.max(170, height * 0.25))), counterHeight: 30, topInset: inset.top };
  return (
    <Screen
      scrollRef={scroll}
      hero={(
        <View>
          <Pour recipe={recipe} rim={rim} poured={!!win} onDone={win ? feel.success : undefined} {...kitchen} />
          <View style={{ position: "absolute", left: size.gutter, right: size.gutter, top: inset.top }}>
            <View style={{ width: "100%", maxWidth: size.maxWidth - size.gutter * 2, alignSelf: "center" }}><Header onBack={home} backIcon="x" backLabel="Close" /></View>
          </View>
        </View>
      )}
      footer={saved ? (
        <ButtonRow>
          <Button label="Make it again" kind="soft" icon="refresh" onPress={again} style={{ flexGrow: 1 }} />
          <Button label="Done" onPress={() => { if (!rating.justMoved()) home(); }} style={{ flex: 3 }} />
        </ButtonRow>
      ) : <RatingButtons rating={rating} later={home} />}
    >
      <View style={{ gap: space.lg, paddingTop: space.lg, paddingBottom: space.xl }}>
        <View>
          <Txt type="title">{`Enjoy your ${recipe.name}!`}</Txt>
          <Txt color="muted">{[`Made for ${plural(entry.n, "person", "people")}.`, shelf].filter(Boolean).join(" ")}</Txt>
        </View>
        <XpPlate win={won} now={now} />
      </View>
      <View onLayout={(e) => { ask.current = kitchen.height + e.nativeEvent.layout.y; }}>
        <RatingBlock rating={rating} recipe={recipe} />
      </View>
    </Screen>
  );
}
