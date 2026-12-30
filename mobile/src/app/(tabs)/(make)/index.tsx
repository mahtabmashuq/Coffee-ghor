import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLiveTimer } from "@/features/LiveTimer";
import { Drinks, type Kind } from "@/features/make/Drinks";
import { SpecialArt, SpecialWords, useTopOfHome } from "@/features/make/Special";
import { useNow } from "@/features/make/useNow";
import { Usual, Waiting, partWay } from "@/features/make/Waiting";
import { streakWords, todaysSpecial } from "@/features/make/words";
import { useStill } from "@/lib/access";
import { ShelfArt, useLook } from "@/look";
import { useAppState } from "@/store/store";
import { clear, size, space, usePalette } from "@/theme";
import { On, Screen, Words, useScreenInsets, useTextScale } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

const KINDS = [{ value: "hot", label: "Hot" }, { value: "cold", label: "Cold" }, { value: "frappes", label: "Frappes" }] as const;
/** The dark shelf goes from the page's cream to near black in this many points, starting under the big words. */
const SHELF = 330, START = 26, FADE = 130;
/** Large text makes the drinks a list, whose first name stands where the cups' tops would be. The shelf is dark sooner, and the list starts lower. */
const SHELF_LARGE = 200, DOWN = 48;
/** Material's tab bar, which Android puts under the page itself. */
const ANDROID_BAR = 80;

export default function Make() {
  const S = useAppState();
  const now = useNow();
  const p = usePalette(), look = useLook(), dark = look.shelf === "standing";
  const [kind, setKind] = useState<Kind>("hot");
  const today = todaysSpecial(S, now);
  // Large text puts the kinds on two lines. The shelf waits for the last of them, so no word stands on the dark.
  const [words, setWords] = useState<number>(size.touch), start = START + Math.max(0, words - size.touch);
  const scale = useTextScale(), list = scale >= 1.4, shelf = dark && list ? SHELF_LARGE : SHELF;
  const { over } = useTopOfHome(`home-${today?.r.id ?? "moka"}`);
  // What <Screen> leaves under the page. The shelf has to be dark down there too, and past it when an iPhone lets the page bounce.
  const end = useScreenInsets().bottom + space.xl, past = Platform.OS === "web" ? end : end + 400;

  const { height: glass } = useWindowDimensions();
  // A pot on the flame comes first where the rest would push its time off the screen.
  const potFirst = !!useLiveTimer() && (scale >= 1.3 || glass < 700);

  // Another kind of drink that comes in under the tab bar would look like nothing happened. So the words go up and take the drinks with them.
  const still = useStill(), safe = useSafeAreaInsets().bottom, bar = Platform.OS === "android" ? ANDROID_BAR + safe : end - space.xl;
  const scroll = useRef<ScreenScroll>(null), moved = useRef(0), tapped = useRef(false), kinds = useRef<ComponentRef<typeof View>>(null), drinks = useRef<ComponentRef<typeof View>>(null);
  const choose = (to: Kind) => { tapped.current = true; setKind(to); };
  useEffect(() => {
    if (!tapped.current) return;
    tapped.current = false;
    const id = requestAnimationFrame(() => drinks.current?.measureInWindow((_x, y, _w, h) => {
      if (y + h <= glass - bar) return;
      kinds.current?.measureInWindow((_kx, at) => { if (at > glass * 0.3) scroll.current?.scrollTo({ y: moved.current + at - glass * 0.3, animated: !still }); });
    }));
    return () => cancelAnimationFrame(id);
  }, [kind, glass, bar, still]);

  // Coming back from a recipe that is now part way: the row that resumes it is at the top, so start there.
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
    <Screen scrollRef={scroll} onScroll={(e) => { moved.current = e.nativeEvent.contentOffset.y; }} gutters={false} hero={<SpecialArt today={today} streak={streakWords(S, now)} />} contentStyle={{ marginTop: -over }}>
      <View style={{ paddingHorizontal: size.gutter }}>
        {potFirst && <Waiting S={S} now={now} />}
        <SpecialWords S={S} today={today} />
        {!potFirst && <Waiting S={S} now={now} />}
      </View>
      <View style={{ flexGrow: 1, paddingTop: space.xs }}>
        {dark && <View pointerEvents="none" style={{ position: "absolute", left: -2000, right: -2000, top: start + shelf - 1, bottom: -past, backgroundColor: p.primaryLow }} />}
        <ShelfArt style={{ top: start, height: shelf, bottom: undefined }} />
        {/* Its grain dies away into the plain dark below, instead of ending at a line. */}
        {dark && <View pointerEvents="none" style={{ position: "absolute", left: -2000, right: -2000, top: start + shelf - FADE, height: FADE, backgroundImage: `linear-gradient(to bottom, ${clear(p.primaryLow)}, ${p.primaryLow})` }} />}
        {/* Above the shelf: the air over its cups reaches up here, and would take the touch. */}
        <View ref={kinds} collapsable={false} pointerEvents="box-none" onLayout={(e) => setWords(e.nativeEvent.layout.height)} style={{ paddingHorizontal: size.gutter, zIndex: 1 }}><Words label="Kind of drink" options={KINDS} value={kind} onChange={choose} /></View>
        <On ground={dark ? "art" : "page"}>
          <View ref={drinks} collapsable={false} style={{ paddingTop: dark && list ? DOWN : 0 }}><Drinks S={S} kind={kind} /></View>
          <View style={{ paddingHorizontal: size.gutter, paddingTop: space.lg }}><Usual S={S} now={now} /></View>
        </On>
      </View>
    </Screen>
  );
}
