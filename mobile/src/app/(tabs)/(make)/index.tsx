import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";

import { special } from "@/core/index.ts";
import { Drinks, type Kind } from "@/features/make/Drinks";
import { SpecialArt, SpecialWords, useTopOfHome } from "@/features/make/Special";
import { useNow } from "@/features/make/useNow";
import { Usual, Waiting, partWay } from "@/features/make/Waiting";
import { streakWords } from "@/features/make/words";
import { ShelfArt, useLook } from "@/look";
import { useAppState } from "@/store/store";
import { size, space, usePalette } from "@/theme";
import { On, Screen, Words, useScreenInsets } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

const KINDS = [{ value: "hot", label: "Hot" }, { value: "cold", label: "Cold" }, { value: "frappes", label: "Frappes" }] as const;
/** The dark shelf goes from the page's cream to near black in this many points, starting under the big words. */
const SHELF = 330, START = 26;

export default function Make() {
  const S = useAppState();
  const now = useNow();
  const p = usePalette(), look = useLook(), dark = look.shelf === "standing";
  const [kind, setKind] = useState<Kind>("hot");
  const today = special(S, now);
  const { over } = useTopOfHome(`home-${today?.r.id ?? "moka"}`);
  // What <Screen> leaves under the page. The shelf has to be dark down there too, and past it when an iPhone lets the page bounce.
  const end = useScreenInsets().bottom + space.xl, past = Platform.OS === "web" ? end : end + 400;

  // Coming back from a recipe that is now part way: the row that resumes it is at the top, so start there.
  const scroll = useRef<ScreenScroll>(null);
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
    <Screen scrollRef={scroll} gutters={false} hero={<SpecialArt today={today} streak={streakWords(S, now)} />} contentStyle={{ marginTop: -over }}>
      <View style={{ paddingHorizontal: size.gutter }}>
        <SpecialWords S={S} today={today} />
        <Waiting S={S} now={now} />
      </View>
      <View style={{ flexGrow: 1, paddingTop: space.xs }}>
        {dark && <View pointerEvents="none" style={{ position: "absolute", left: -2000, right: -2000, top: START + SHELF - 1, bottom: -past, backgroundColor: p.primaryLow }} />}
        <ShelfArt style={{ top: START, height: SHELF, bottom: undefined }} />
        <View style={{ paddingHorizontal: size.gutter }}><Words label="Kind of drink" options={KINDS} value={kind} onChange={setKind} /></View>
        <On ground={dark ? "art" : "page"}>
          <Drinks S={S} kind={kind} />
          <View style={{ paddingHorizontal: size.gutter, paddingTop: space.lg }}><Usual S={S} now={now} /></View>
        </On>
      </View>
    </Screen>
  );
}
