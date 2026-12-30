import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, BackHandler, View, useWindowDimensions, type ScrollView } from "react-native";

import { Wordmark } from "@/brand/Wordmark";
import { GRINDERS, RECIPES, aAn, finishSetup, missing, recipe, selectDrink, setGrinderType, type GrinderType, type Recipe, type State } from "@/core/index.ts";
import { ChoiceList } from "@/features/pantry/ChoiceList";
import { MokaPicker, PitcherPicker, pitcherNote } from "@/features/pantry/Equipment";
import { KitchenPage } from "@/features/pantry/KitchenPage";
import { JugSizeScene, PotSizeScene } from "@/features/pantry/SizeScenes";
import { Kitchen, Scene, type KitchenProps } from "@/scenes";
import { goBack, moveOnce, openPage } from "@/lib/nav";
import { act, getState, useAppState } from "@/store/store";
import { size, space } from "@/theme";
import { Button, ButtonRow, Group, IconButton, Press, ProgressSteps, Row, Txt, iconName, useTextScale } from "@/ui";

const HELLO = 0, POT = 1, GRINDER = 2, PITCHER = 3, READY = 4;
const QUESTIONS = 3;
const TITLES = ["Coffee Ghor", "Which moka pot do you have?", "How do you grind your coffee?", "What size is your milk pitcher?", "Your kitchen is ready"];
/** The scene that shows each answer: a grinder at work, a hand crank, or a bag of ground coffee. */
const GRIND_SCENE = { electric: "grind", manual: "crank", none: "measure" } as const;

/** The drink that was picked, if this kitchen can make it, or else the first one it can. */
const firstDrink = (S: State): Recipe => [recipe(S), ...RECIPES].find((r) => !missing(S, r).length) ?? recipe(S);

export default function Welcome() {
  const S = useAppState();
  // Remembered from when it opened. From Pantry there is no hello, no skip, and closing it changes nothing.
  const [first] = useState(() => !getState().setupDone);
  const start = first ? HELLO : POT;
  const [at, setAt] = useState(start);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  // The next question has its button in the same place, so a double tap would skip it unread.
  const go = (to: number) => moveOnce(() => {
    setAt(to);
    AccessibilityInfo.announceForAccessibility(TITLES[to]);
  });
  // After the new words are in place, or the old scroll position survives.
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [at]);
  const back = useCallback(() => { if (at > start) setAt(at - 1); else if (!first) goBack(); }, [at, start, first]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { if (at === start) return false; back(); return true; });
    return () => sub.remove();
  }, [at, start, back]);

  // A code brought in from the web already holds the equipment, so there is nothing left to ask.
  useFocusEffect(useCallback(() => { if (first && getState().setupDone) router.replace("/"); }, [first]));

  const leave = (drink?: Recipe) => moveOnce(() => {
    act((s) => (drink ? selectDrink(finishSetup(s), drink.id) : finishSetup(s)));
    router.replace("/");
    if (drink) router.push(`/drink/${drink.id}`);
  });

  // With very large words the second choice scrolls with the page, so the footer never crowds it out.
  const large = useTextScale() >= 1.5;

  if (at === HELLO) {
    const web = <Button kind="quiet" label="I already use Coffee Ghor on the web" onPress={() => openPage("/transfer")} style={{ paddingHorizontal: 0 }} />;
    return (
    <KitchenPage
      scrollRef={scroll} scene={(box) => <Hello {...box} />}
      footer={<>
        <Button label="Set up my kitchen" onPress={() => go(POT)} />
        {!large && web}
      </>}
    >
      <Txt type={large ? "title" : "hero"} heading>Coffee Ghor</Txt>
      <Txt type="step">Ghor means home. Make good coffee in yours, one step at a time, with the moka pot you already have.</Txt>
      <Txt color="muted">Three quick questions first, so every amount fits your kitchen.</Txt>
      {large && web}
    </KitchenPage>
    );
  }

  const top = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
      <IconButton icon={!first && at === POT ? "x" : "back"} label={!first && at === POT ? "Close" : "Back"} onPress={back} style={{ marginLeft: -space.md }} />
      {at < READY && <View style={{ flex: 1 }}><ProgressSteps label="Setup" total={QUESTIONS} index={at - 1} /></View>}
      {at < READY && first && (
        <Press feedback="dim" haptic="none" onPress={() => leave()} accessibilityLabel="Skip setup" accessibilityHint="Keeps the usual sizes. You can change them in Pantry." style={{ minHeight: size.touch, minWidth: size.touch, justifyContent: "center", alignItems: "flex-end", paddingLeft: space.sm }}>
          <Txt type="strong">Skip</Txt>
        </Press>
      )}
    </View>
  );

  if (at === READY) {
    const drink = firstDrink(S);
    const all = <Button kind="quiet" label={`See all ${RECIPES.length} drinks`} onPress={() => leave()} />;
    return (
      <KitchenPage
        top={top} scrollRef={scroll} scene={(box) => <Scene {...box} a="serve" recipe={drink} progress={null} />}
        footer={first ? <>
          <Button label={`Start with ${aAn(drink.name)}`} onPress={() => leave(drink)} />
          {!large && all}
        </> : <Button label="Done" icon="check" onPress={() => goBack()} />}
      >
        <View style={{ gap: space.xs }}>
          <Txt type="title">{TITLES[READY]}</Txt>
          <Txt>Every recipe now fits what you have. You can change it any time in Pantry.</Txt>
        </View>
        <Group>
          <Row icon="moka" title="Moka pot" value={`${S.mokaSize} cup, ${S.mokaWater} ml`} />
          <Row icon={iconName(GRINDERS[S.grinderType][0])} title="Grinder" value={{ electric: "Electric", manual: "Manual", none: "None" }[S.grinderType]} />
          <Row icon="pitcher" title="Milk pitcher" value={`${S.pitcher} ml`} />
        </Group>
        {first && large && all}
      </KitchenPage>
    );
  }

  return (
    <KitchenPage
      top={top} scrollRef={scroll}
      scene={(box) => at === POT ? <PotSizeScene {...box} size={S.mokaSize} />
        : at === GRINDER ? <Scene {...box} a={GRIND_SCENE[S.grinderType]} recipe={recipe(S)} progress={null} />
        : <JugSizeScene {...box} ml={S.pitcher} />}
      footer={<ButtonRow><Button label="Next" iconAfter="next" onPress={() => go(at + 1)} style={{ flex: 1 }} /></ButtonRow>}
    >
      <Txt type="title">{TITLES[at]}</Txt>
      {at === POT && <>
        <MokaPicker />
        <Txt color="muted">The number of cups is usually stamped on the bottom. Not sure? Fill the base to just below the valve and measure the water.</Txt>
      </>}
      {at === GRINDER && (
        <ChoiceList<GrinderType>
          label="Grinder" value={S.grinderType} onChange={(v) => act((s) => setGrinderType(s, v, true))}
          choices={(Object.keys(GRINDERS) as GrinderType[]).map((k) => ({ value: k, icon: iconName(GRINDERS[k][0]), title: GRINDERS[k][1], note: GRINDERS[k][2] }))}
        />
      )}
      {at === PITCHER && <>
        <PitcherPicker hideLabel />
        <Txt color="muted">{`${pitcherNote(S.pitcher)} No pitcher? Pick 350 ml and use a tall mug.`}</Txt>
      </>}
    </KitchenPage>
  );
}

/** The pot and the word for home, painted on the kitchen wall and standing on its counter. */
function Hello(box: Required<KitchenProps>) {
  const scale = Math.min(1.3, useTextScale());
  const { width } = useWindowDimensions();
  // The lockup is about 3.2 letters wide and 1.5 high, and it grows with the text setting by itself.
  // There are no buttons on this wall, so the pot can use the space they would take.
  const tall = box.height - box.counterHeight - (box.topInset - size.touch);
  const letters = Math.floor(Math.min((width - size.gutter * 2) / 3.3, tall / 1.55, 150) / scale);
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Kitchen {...box} reach={{ left: 100, right: 100, top: 200 }}>{null}</Kitchen>
      <View style={{ position: "absolute", left: 0, right: 0, bottom: box.counterHeight - 8, alignItems: "center" }}><Wordmark bangla size={letters} /></View>
    </View>
  );
}
