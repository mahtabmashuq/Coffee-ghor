import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, BackHandler, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GRINDERS, RECIPES, finishSetup, missing, recipe, selectDrink, setGrinderType, setupView, type DrinkId, type GrinderType, type Recipe, type SceneId, type State } from "@/core/index.ts";
import { LangSwitch } from "@/features/LangSwitch";
import { Choice } from "@/features/make/Choice";
import { DrinkThumb } from "@/features/make/Thumb";
import { MokaPicker, PitcherPicker, pitcherNote } from "@/features/pantry/Equipment";
import { JugSizeArt, PotSizeArt } from "@/features/pantry/SizeArt";
import { useStill } from "@/lib/access";
import { goBack, moveOnce, openPage } from "@/lib/nav";
import { useHeight } from "@/features/cook/useHeight";
import { capital } from "@/lib/words";
import { ArtWords, HeroArt, SceneArt, prefetchArt, useArtHeight, useLook } from "@/look";
import { LookPicker } from "@/look/LookPicker";
import { act, getState, useAppState } from "@/store/store";
import { corner, fit, motion, out, radius, size, space, usePalette } from "@/theme";
import { Button, Display, Group, Header, Press, Row, Screen, Txt, useControlFill, useTextScale } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

type Page = "hello" | "pot" | "grinder" | "look" | "drink" | "pitcher" | "ready";
/** The first time: two questions, how the app looks, and a drink. Again from Equipment: the three questions, and what it now says. */
const FIRST: Page[] = ["hello", "pot", "grinder", "look", "drink"], AGAIN: Page[] = ["pot", "grinder", "pitcher", "ready"];
const TITLES: Record<Page, string> = {
  hello: "Coffee Ghor", pot: "Which moka pot do you have?", grinder: "How do you grind your coffee?", look: "How should it look?",
  drink: "What shall we make first?", pitcher: "What size is your milk pitcher?", ready: "Your kitchen is ready",
};
/** What each answer looks like: a grinder at work, a hand crank, or a bag of ground coffee. */
const GRIND = { electric: "grind", manual: "crank", none: "measure" } as const satisfies Record<GrinderType, SceneId>;
const answers = (Object.keys(GRINDERS) as GrinderType[]).map((value) => ({ value, title: GRINDERS[value][1], note: GRINDERS[value][2] }));

/** Three to begin with, from easy to not so easy, and why you might want each. */
const STARTERS: Partial<Record<DrinkId, string>> = { moka: "The easiest", americano: "Black, bigger cup", cappuccino: "Needs a milk frother" };
function starters(S: State): Recipe[] {
  const can = RECIPES.filter((r) => !missing(S, r).length);
  return [...can.filter((r) => STARTERS[r.id]), ...can.filter((r) => !STARTERS[r.id])].slice(0, 3);
}

/** The picture of the first page, by where the name stands: its cup, or the whole lit door, from the top to the foot, and how much of each side is only wall. Shares of its height and its width. */
const CUP = { above: { from: 0.35, to: 0.81, sides: 0.16 }, below: { from: 0.09, to: 0.745, sides: 0.05 } } as const;
/** How high that picture is drawn, and how wide. */
const HOME = { w: 390, h: 560 };

/**
 * The picture of the first page. The words under it, the choice of language and the button come first, and it gets the height that is left: `words` is where they may begin.
 * With less than it wants it is drawn smaller, all of the cup, and not cut. `free`: how far down the clock, or the name on the picture, reaches.
 */
function helloArt({ words, free, width, above }: { words: number; free: number; width: number; above: boolean }) {
  const { from, to, sides } = CUP[above ? "above" : "below"], foot = words - space.md;
  // As large as there is room for and no wider than the screen. Never so small that it would not reach the top, or that the cup is lost: then the door goes on above the screen.
  const full = width / HOME.w, scale = Math.max(foot / (to * HOME.h), full * 0.5, Math.min(full, (foot - free) / ((to - from) * HOME.h)));
  const all = HOME.h * scale, height = Math.round(foot + (1 - to) * all);
  return { height, scale, sides, focus: [0.5, (height / 2 - (foot - to * all)) / all] as [number, number], cup: foot - (to - from) * all };
}

export default function Welcome() {
  const S = useAppState();
  // Remembered from when it opened. From Equipment there is no hello, no skip, and closing it changes nothing.
  const [first] = useState(() => !getState().setupDone);
  const pages = first ? FIRST : AGAIN;
  const [at, setAt] = useState(0), page = pages[at];
  const scroll = useRef<ScreenScroll>(null);
  const look = useLook(), still = useStill(), inset = useSafeAreaInsets(), large = useTextScale() >= 1.4;
  const window = useWindowDimensions(), small = window.height < 700, most = useArtHeight(520), melts = !look.foot;
  const hello = useHeight(), buttons = useHeight(), scale = Math.min(1.3, useTextScale());

  // On a small phone the picture gives its room to the answers: one that is out of sight looks like one that is not there.
  const low = useArtHeight(small ? 120 : large ? 170 : 270);

  // The next question has its button in the same place, so a double tap would skip it unread.
  const next = () => moveOnce(() => { setAt(at + 1); AccessibilityInfo.announceForAccessibility(TITLES[pages[at + 1]]); });
  // After the new words are in place, or the old scroll position survives.
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [at]);
  const back = useCallback(() => { if (at > 0) setAt(at - 1); else if (!first) goBack(); }, [at, first]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { if (at === 0) return false; back(); return true; });
    return () => sub.remove();
  }, [at, back]);
  // The pictures of the next pages, so that they are there when their page is.
  useEffect(() => { prefetchArt(look.id, ["size-table", "size-pot", "size-cup", `scene-${GRIND[S.grinderType]}`, "recipe-moka"]); }, [look.id, S.grinderType]);

  // A code brought in from the web already holds the equipment, so there is nothing left to ask.
  useFocusEffect(useCallback(() => { if (first && getState().setupDone) router.replace("/"); }, [first]));

  const leave = (drink?: Recipe) => moveOnce(() => {
    act((s) => (drink ? selectDrink(finishSetup(s), drink.id) : finishSetup(s)));
    router.replace("/");
    if (drink) router.push(`/drink/${drink.id}`);
  });

  if (page === "hello") {
    const web = <Button kind="quiet" haptic="none" label="I already use it on the web" accessibilityLabel="I already use Coffee Ghor on the web" onPress={() => openPage("/transfer")} />;
    // With larger words the name stands on the page, and the way in from the web comes after the rest. On a small phone that begins sooner. On a screen on its side there is no room above the cup either.
    const above = look.words === "above", crowded = large || (small && scale > 1.1) || window.height < 480, on = above && !crowded && window.width <= window.height;
    const name = <Display max={64} min={30}>Coffee Ghor</Display>;
    const nameHeight = fit("Coffee Ghor", Math.min(window.width, size.maxWidth) - size.gutter * 2, { max: 64 * scale, lines: 1 }).size * 1.2;
    // Where the words may begin so that the last of them ends above the buttons, clear of the fade.
    const room = window.height - (space.md + buttons.height + Math.max(inset.bottom, space.lg) + space.xs) - (small ? space.xl : space.xxl) - hello.height;
    const least = inset.top + (on ? nameHeight + space.xxl : crowded && small ? 44 : 80), fits = room >= least;
    // With all the room it wants, the picture is as on Home.
    const wants = most - (above ? space.xxxl : Math.round(most * 0.21)), whole = room >= wants;
    const cut = helloArt({ words: Math.max(least, room), free: inset.top + (on ? nameHeight * 0.95 : 0), width: window.width, above });
    const height = whole ? most : cut.height;
    const nameTop = window.width > 500 ? inset.top + space.xxl : whole ? most * 0.15 : Math.max(inset.top, Math.min(most * 0.15, cut.cup - nameHeight));
    const about = <Txt type="step">Ghor means home. Make good coffee in yours, one step at a time, with the moka pot you already have.</Txt>;
    const lang = large ? <LangSwitch /> : (
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
        <Txt type="strong" aria-hidden>Steps in</Txt>
        <LangSwitch fit />
      </View>
    );
    return (
      <Screen
        scrollRef={scroll}
        hero={<HeroArt name="home-cappuccino" height={height} foot={whole ? 90 : 40} {...(!whole && { scale: cut.scale, sides: cut.sides, focus: cut.focus })}>{on && <ArtWords top={nameTop}>{name}</ArtWords>}</HeroArt>}
        contentStyle={{ marginTop: (whole ? wants : Math.max(least, room)) - height }}
        footer={<View {...buttons.props} style={{ gap: space.sm }}><Button label="Set up my kitchen" onPress={next} />{!crowded && web}</View>}
      >
        <View {...hello.props} style={{ gap: small ? space.md : space.lg }}>
          {!on && name}
          {/* The choice is seen before the last words are, when not all of it can be. */}
          {!fits && lang}
          {about}
          {fits && lang}
          {crowded && web}
        </View>
      </Screen>
    );
  }

  const top = (
    <Header
      onBack={back} backIcon={!first && at === 0 ? "x" : "back"} backLabel={!first && at === 0 ? "Close" : "Back"}
      right={first && page !== "drink" && <Skip onPress={() => leave()} />}
    />
  );
  // Words that come in with their page; the picture dissolves by itself.
  const fade = still ? undefined : FadeIn.duration(motion.arrive).easing(out);
  const count = page === "ready" || page === "drink" ? null : `${first ? at : at + 1} of 3`;
  const title = (
    <View>
      {count && <Txt type="strong" color="muted" accessibilityLabel={`Question ${count}`}>{count}</Txt>}
      <Display max={38} min={30} lines={3}>{TITLES[page]}</Display>
    </View>
  );
  const go = <Button label="Next" iconAfter="next" onPress={next} />;

  if (page === "look") {
    return (
      <Screen key="look" scrollRef={scroll} header={top} footer={go} contentStyle={{ gap: space.xl }}>
        {title}
        <LookPicker />
        <Txt type="small" color="muted">You can change it any time, in Pantry under Settings.</Txt>
      </Screen>
    );
  }

  const art = { height: low, foot: melts ? 90 : 0 };
  const hero = page === "drink" || page === "ready" ? <HeroArt name={`recipe-${page === "drink" ? "moka" : recipe(S).id}`} {...art} shade={inset.top + 56} />
    : page === "pot" ? <PotSizeArt size={S.mokaSize} height={low} edge />
    : page === "pitcher" ? <JugSizeArt ml={S.pitcher} height={low} edge />
    : <SceneArt scene={GRIND[S.grinderType]} drink={S.drink} {...art} />;
  const list = page === "drink" ? starters(S) : [];
  return (
    <Screen
      key="ask" scrollRef={scroll} hero={hero} header={top}
      footer={page === "drink" ? <Button kind="soft" haptic="none" label={`See all ${RECIPES.length} drinks`} onPress={() => leave()} />
        : page === "ready" ? <Button label="Done" icon="check" onPress={() => goBack()} /> : go}
      contentStyle={{ marginTop: !melts ? space.lg : small ? 0 : -space.xl }}
    >
      <Animated.View key={page} entering={fade} style={{ gap: small ? space.lg : space.xl }}>
        {title}
        {page === "pot" && <>
          <MokaPicker />
          <Txt color="muted">A moka pot is the metal pot that makes coffee on the stove. The number of cups is usually stamped on the bottom. Not sure? Keep 6 and check it later in Pantry.</Txt>
        </>}
        {page === "grinder" && <Choice label="Grinder" answers={answers} value={S.grinderType} onChange={(v) => act((s) => setGrinderType(s, v, true))} />}
        {page === "pitcher" && <>
          <PitcherPicker hideLabel />
          <Txt color="muted">{`${pitcherNote(S.pitcher)} No pitcher? Pick 350 ml and use a tall mug.`}</Txt>
        </>}
        {page === "drink" && (
          <Group>
            {list.map((r) => <Row key={r.id} lead={<DrinkThumb drink={r.id} />} title={r.name} note={capital([STARTERS[r.id], `about ${setupView(S, r).plan.minutes} min`].filter(Boolean).join(", "))} onPress={() => leave(r)} />)}
          </Group>
        )}
        {page === "ready" && <>
          <Txt>Every recipe now fits what you have. You can change it any time in Pantry.</Txt>
          <Group>
            <Row title="Moka pot" value={`${S.mokaSize} cup, ${S.mokaWater} ml`} />
            <Row title="Grinder" value={{ electric: "Electric", manual: "Manual", none: "None" }[S.grinderType]} />
            <Row title="Milk pitcher" value={`${S.pitcher} ml`} />
          </Group>
        </>}
      </Animated.View>
    </Screen>
  );
}

function Skip({ onPress }: { onPress: () => void }) {
  const p = usePalette(), fill = p[useControlFill()];
  return (
    <Press
      feedback="dim" haptic="none" onPress={onPress} accessibilityLabel="Skip setup" accessibilityHint="Keeps the usual sizes. You can change them in Pantry."
      style={{ minHeight: size.touch, justifyContent: "center", paddingHorizontal: space.lg, ...corner(radius.touch), backgroundColor: fill }}
    >
      <Txt type="strong">Skip</Txt>
    </Press>
  );
}
