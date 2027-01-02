import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, useWindowDimensions, View } from "react-native";

import { entryXP, goView, makeAgain, plural, recipeById, selectDrink, stats, type LogEntry } from "@/core/index.ts";
import { LiveTimer, useLiveTimer } from "@/features/LiveTimer";
import { RatingBlock, RatingButtons } from "@/features/rating/RatingBlock";
import { useRating } from "@/features/rating/useRating";
import { useStill } from "@/lib/access";
import { feel } from "@/lib/feel";
import { act, useAppState } from "@/store/store";
import { size, space } from "@/theme";
import { Button, ButtonRow, Display, Screen, Txt, useScreenInsets } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";
import { Earned, EarnedLines } from "./Earned";
import { FinishArt, useFinish } from "./FinishArt";
import { winFor } from "./win";

/** The finish: the drink from above, what it earned, then each person's rating. */
export function DoneScreen({ entry }: { entry: LogEntry }) {
  const S = useAppState();
  const inset = useScreenInsets(), still = useStill();
  const { width, height } = useWindowDimensions();
  const recipe = recipeById(entry.d);
  const [win] = useState(() => winFor(entry.t));
  const badge = !!win?.reward.badges.length, { inside, height: picture } = useFinish(recipe, badge);
  // Another pot can still be on the heat.
  const timer = useLiveTimer();
  const rating = useRating(entry, { shown: true });
  const { saved, done, cur } = rating.draft;

  const now = useMemo(() => stats(S), [S]);
  // A rating earns XP for the same drink, so it joins the list.
  const rated = win ? entryXP(entry) - entryXP(win.entry) : 0;
  const won = win && {
    gained: win.reward.gained + rated, from: win.reward.a, up: win.reward.up, badges: win.reward.badges,
    lines: rated > 0 ? [...win.lines, { text: "Rated it", xp: rated }] : win.lines,
  };
  // With the cup, not with the button: the light comes up on it now.
  useEffect(() => { if (win) feel.success(); }, [win]);

  // The chips, the next person and the advice all appear where the stars are. Bring that into view, and move no further than it takes.
  const scroll = useRef<ScreenScroll>(null);
  const ask = useRef({ y: 0, h: 0 }), foot = useRef(0), from = useRef(0);
  const turn = `${saved} ${done.length} ${cur.rating > 0 && cur.rating < 5}`, seen = useRef(turn), waiting = useRef(false);
  const show = () => {
    if (!waiting.current) return;
    waiting.current = false;
    const { y, h } = ask.current, top = Math.max(0, picture + y - inset.top);
    const bottom = picture + y + h + space.xl - (height - foot.current - Math.max(inset.bottom, space.lg) - space.lg);
    const to = saved ? top : Math.min(top, Math.max(from.current, bottom));
    if (Math.abs(to - from.current) > 2) scroll.current?.scrollTo({ y: to, animated: !still });
  };
  const latest = useRef(show);
  useEffect(() => { latest.current = show; });
  useEffect(() => {
    if (seen.current === turn) return;
    seen.current = turn;
    waiting.current = true;
    // As soon as the new height is known. When it has not changed, nobody says so.
    const id = setTimeout(() => latest.current(), 160);
    return () => clearTimeout(id);
  }, [turn]);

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

  const room = Math.min(width - inset.left - inset.right, size.maxWidth) - size.gutter * 2;
  return (
    <Screen
      scrollRef={scroll} onScroll={(e) => { from.current = e.nativeEvent.contentOffset.y; }}
      hero={<FinishArt recipe={recipe} people={entry.n} fresh={!!win} badge={badge} onClose={home} />}
      footer={(
        <View onLayout={(e) => { foot.current = e.nativeEvent.layout.height; }}>
          {saved ? (
            <ButtonRow>
              <Button label="Make it again" kind="soft" onPress={again} style={{ flexGrow: 1 }} />
              <Button label="Done" onPress={() => { if (!rating.justMoved()) home(); }} style={{ flexGrow: 1 }} />
            </ButtonRow>
          ) : <RatingButtons rating={rating} later={home} />}
        </View>
      )}
    >
      <View style={{ gap: space.md, marginTop: inside && !timer ? -space.xl : -space.sm }}>
        <LiveTimer />
        {!inside && (
          <View>
            <Display max={50} min={44}>{`Enjoy your ${recipe.name}`}</Display>
            <Txt color="muted">{`Made for ${plural(entry.n, "person", "people")}`}</Txt>
          </View>
        )}
        <Earned win={won} now={now} width={room} />
      </View>
      <View style={{ paddingTop: space.xl }} onLayout={(e) => { const { y, height: h } = e.nativeEvent.layout; ask.current = { y, h }; requestAnimationFrame(() => latest.current()); }}>
        <RatingBlock rating={rating} recipe={recipe} fresh />
      </View>
      {won && won.lines.length > 1 && <View style={{ paddingTop: space.xxl }}><EarnedLines lines={won.lines} /></View>}
    </Screen>
  );
}
