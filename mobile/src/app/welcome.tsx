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
import { capital } from "@/lib/words";
import { ArtWords, HeroArt, SceneArt, prefetchArt, useArtHeight, useLook } from "@/look";
import { LookPicker } from "@/look/LookPicker";
import { act, getState, useAppState } from "@/store/store";
import { corner, motion, out, radius, size, space, usePalette } from "@/theme";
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

export default function Welcome() {
  const S = useAppState();
  // Remembered from when it opened. From Equipment there is no hello, no skip, and closing it changes nothing.
  const [first] = useState(() => !getState().setupDone);
  const pages = first ? FIRST : AGAIN;
  const [at, setAt] = useState(0), page = pages[at];
  const scroll = useRef<ScreenScroll>(null);
  const look = useLook(), still = useStill(), inset = useSafeAreaInsets(), large = useTextScale() >= 1.4;
  const window = useWindowDimensions(), small = window.height < 700, tall = useArtHeight(!large ? 520 : small ? 260 : 380), melts = !look.foot;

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
    const above = look.words === "above";
    const name = <Display max={64}>Coffee Ghor</Display>;
    return (
      <Screen
        scrollRef={scroll} hero={<HeroArt name="home-cappuccino" height={tall} foot={90}>{above && !large && <ArtWords top={window.width > 500 ? inset.top + space.xxl : tall * 0.15}>{name}</ArtWords>}</HeroArt>}
        contentStyle={{ gap: space.lg, marginTop: !above ? -tall * 0.21 : large ? -tall * 0.1 : -space.xxxl }}
        footer={<><Button label="Set up my kitchen" onPress={next} />{!large && web}</>}
      >
        {(!above || large) && name}
        <Txt type="step">Ghor means home. Make good coffee in yours, one step at a time, with the moka pot you already have.</Txt>
        <LangSwitch />
        {large && web}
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
  const hero = page === "drink" || page === "ready" ? <HeroArt name={`recipe-${page === "drink" ? "moka" : recipe(S).id}`} {...art} />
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
