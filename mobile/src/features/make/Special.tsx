import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useEffect } from "react";

import { Wordmark } from "@/brand/Wordmark";
import { SPECIAL_XP, setupView, type Recipe } from "@/core/index.ts";
import { useLiveTimer } from "@/features/LiveTimer";
import { openPage } from "@/lib/nav";
import { usePages } from "@/store/store";
import { ArtWords, HeroArt, cover, prefetchArt, shot, useArtHeight, useLook, type ArtName } from "@/look";
import { clear, size, space, usePalette, widthOf } from "@/theme";
import { Button, Display, IconButton, Tag, Txt, useTextScale } from "@/ui";
import { effort, type streakWords } from "./words";

export type Today = { r: Recipe; done: boolean } | null;
const picture = (today: Today): ArtName => `home-${today?.r.id ?? "moka"}`;
const open = (r: Recipe) => openPage(`/drink/${r.id}`);

/** Where the cup stands in the picture, as a share of its height. What is under that is empty table. */
const FOOT = { above: 0.83, below: 0.75 };

/** How the top of Home is laid out: the picture's height, how much of the page lies on its foot, and whether the name fits on the picture above the cup. */
export function useTopOfHome(name: ArtName): { height: number; over: number; above: boolean } {
  const look = useLook(), { width, height: glass } = useWindowDimensions();
  // On a small phone the picture gives way to a running timer and to large words, which would otherwise be under the tab bar. A cup that fills its picture would come up under the words at the top, so there it gives less.
  const timer = !!useLiveTimer() && glass < 740;
  const large = useTextScale() >= 1.3 || timer, height = useArtHeight(large ? (glass < 740 && look.words === "below" ? 320 : 400) : look.words === "above" ? 534 : 560);
  const s = shot(look.id, name), at = cover(width, height, s);
  // The page begins just under the cup, whatever part of the picture this screen shows.
  const foot = at.top + at.height * FOOT[look.words];
  return { height, over: Math.max(0, Math.round(height - foot - (look.words === "above" ? space.md : space.sm))), above: look.words === "above" && !large };
}

/** Today's special, from edge to edge. It changes when the special does and at no other time. */
export function SpecialArt({ today, streak }: { today: Today; streak: ReturnType<typeof streakWords> }) {
  const p = usePalette(), look = useLook(), inset = useSafeAreaInsets();
  const name = picture(today), { height, above } = useTopOfHome(name), { width } = useWindowDimensions(), scale = useTextScale();
  // The days in a row go under the name of the app when they do not fit beside it, and there a lit doorway can be behind them.
  const wraps = !!streak && (scale >= 1.3 || width < 360);
  const title = today?.r.name ?? "Nothing to make yet";
  useEffect(() => { if (today) prefetchArt(look.id, [`recipe-${today.r.id}`]); }, [look.id, today]);
  return (
    <HeroArt name={name} height={height}>
      {wraps && look.words === "below" && <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: inset.top + 130, backgroundImage: `linear-gradient(to bottom, ${clear(p.bg, 0.8)}, ${clear(p.bg, 0.65)} 60%, ${clear(p.bg)})` }} />}
      {/* The picture opens the drink too. A screen reader has the button for that. */}
      {today && <Pressable aria-hidden accessible={false} focusable={false} tabIndex={-1} importantForAccessibility="no" onPress={() => open(today.r)} style={StyleSheet.absoluteFill} />}
      <ArtWords top={inset.top + space.hair}>
        <View pointerEvents="none" style={{ minHeight: 38, flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: space.md }}>
          <Wordmark size={21} heading />
          {streak && <Txt type="small" color={above ? "ink" : "muted"} accessibilityLabel={streak.full}>{streak.short}</Txt>}
        </View>
        {above && <Name>{title}</Name>}
      </ArtWords>
    </HeroArt>
  );
}

/** The drink's name above its cup. A long one takes two lines, small enough that both stay clear of the foam. */
function Name({ children }: { children: string }) {
  const { width } = useWindowDimensions(), room = Math.min(width, size.maxWidth) - size.gutter * 2;
  const long = widthOf(children, 40) > room;
  return <Display max={long ? 44 : 60} min={long ? 34 : 40}>{children}</Display>;
}

/** What to say about today's special, and the one button. */
export function SpecialWords({ today }: { today: Today }) {
  const page = usePages();
  const { above } = useTopOfHome(picture(today)), live = !!useLiveTimer(), narrow = useWindowDimensions().width < 360, large = useTextScale() >= 1.3;
  if (!today) {
    return (
      <View style={{ gap: space.md }}>
        {!above && <Display max={48}>Nothing to make yet</Display>}
        <Txt>Tick what you have in the kitchen, and the app shows what you can make.</Txt>
        <Button label="Open Pantry" onPress={() => router.navigate("/pantry")} />
      </View>
    );
  }
  const { r, done } = today, work = effort(setupView(page(r.id), r));
  const label = `${done ? "Make again" : "Make it"}, ${r.name}, ${work}`;
  if (above || !(large || narrow)) {
    return (
      <View style={{ gap: space.xs }}>
        {!above && <Display max={56}>{r.name}</Display>}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Txt type="strong">{done ? "Today's special, done" : `Today's special, +${SPECIAL_XP} XP`}</Txt>
            <Txt>{done ? "A new one tomorrow" : work}</Txt>
          </View>
          <Button kind={done ? "soft" : "primary"} haptic="none" label={done ? "Again" : "Make it"} accessibilityLabel={label} onPress={() => open(r)} style={{ paddingHorizontal: space.xl }} />
        </View>
      </View>
    );
  }
  // Large words and the narrowest phones need the width: the button is round and stands beside the name.
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.sm }}>
        <Txt color="muted">{done ? "Today's special, done until tomorrow" : "Today's special"}</Txt>
        {!done && <Tag>{`+${SPECIAL_XP} XP`}</Tag>}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <Display max={48} style={{ flex: 1 }}>{r.name}</Display>
        <IconButton big kind={done ? "soft" : "primary"} icon="next" label={label} onPress={() => open(r)} />
      </View>
      {/* A running pot needs the room more. */}
      {!live && <Txt>{done ? "A new one tomorrow" : work}</Txt>}
    </View>
  );
}
