import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";

import { RECIPES, goView, restart, selectDrink, setupView, type Recipe, type State } from "@/core/index.ts";
import { LangSwitch } from "@/features/LangSwitch";
import { LiveTimer, useLiveTimer } from "@/features/LiveTimer";
import { Amounts } from "@/features/make/Amounts";
import { CupTarget } from "@/features/make/CupLink";
import { LastTime } from "@/features/make/LastTime";
import { Missing } from "@/features/make/Missing";
import { MainOptions, MoreOptions, chosenWords } from "@/features/make/Options";
import { effort } from "@/features/make/words";
import { confirm } from "@/features/pantry/confirm";
import { useStill } from "@/lib/access";
import { moveOnce, openPage } from "@/lib/nav";
import { HeroArt, useArtHeight, useLook } from "@/look";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { isDone } from "@/timer/clock";
import { useTimer } from "@/timer/TimerProvider";
import { Button, ButtonRow, Display, Header, Notice, Row, Screen, Txt, useTextScale } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

export default function Drink() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe) return <Redirect href="/" />;
  return <Setup recipe={recipe} />;
}

/** This drink picked, with your place in it kept. Looking at a recipe does not pick it, so a pot that is part way elsewhere is safe until you change something here. */
const picked = (s: State, r: Recipe): State => (s.drink === r.id && (s.view === "setup" || s.view === "cook") ? s : selectDrink(s, r.id));

function Setup({ recipe }: { recipe: Recipe }) {
  const S = picked(useAppState(), recipe);
  const look = useLook();
  // With large text or a very narrow phone the footer keeps only its one button, or it would cover the recipe.
  const { width, height: glass } = useWindowDimensions();
  const large = useTextScale() >= 1.4, tight = large || width < 360;
  // The picture is cut straight, or it melts into the page and the name stands on its last part. On a small phone it gives way to a running timer.
  const live = !!useLiveTimer(), melts = !look.foot, height = useArtHeight(live && glass < 700 ? 200 : large ? 260 : melts ? 430 : 322);

  // Opened choices come up to the top third of the glass.
  const scroll = useRef<ScreenScroll>(null), moved = useRef(0), still = useStill();
  const show = (y: number) => { if (y > glass * 0.3) scroll.current?.scrollTo({ y: moved.current + y - glass * 0.22, animated: !still }); };

  const v = setupView(S, recipe);
  const change = (next: (s: State) => State) => act((s) => next(picked(s, recipe)));
  const { timer, stop } = useTimer();
  const cook = (from: "top" | "here") => moveOnce(() => {
    // The recipe can have become shorter than the saved step, so only a step core offers is resumed.
    const anew = from === "top" || v.resumeStep === null;
    // A new pot does not begin with the last one's "Time is up". A timer that still runs is never stopped here: that pot may be on the flame.
    if (anew && timer?.drink === recipe.id && isDone(timer, Date.now())) stop();
    change((s) => (anew ? restart(s) : goView(s, "cook")));
    router.push(`/cook/${recipe.id}`);
  });

  // Part way: other amounts would mean another recipe, so nothing changes until that is said out loud.
  const at = v.resumeStep, [unlocked, unlock] = useState(false), locked = at !== null && !unlocked;
  const ask = () => confirm({
    title: "Start again from step 1?", text: `You are at step ${at! + 1} of ${v.stepCount}. New amounts mean starting over.`, yes: "Change amounts", onYes: () => unlock(true),
  });

  const warnings = v.notes.filter((n) => n.kind === "warn"), tip = v.notes.find((n) => n.kind === "tip")?.text;
  // Something was off last time: that comes before the choices it is about.
  const advised = !!v.last && !!S.log.findLast((x) => x.d === recipe.id && x.rating)?.issues.length;
  const last = v.last && <LastTime S={S} recipe={recipe} last={v.last} />;
  const work = effort(v);
  const again = at !== null && <Button kind="soft" label="Start over" accessibilityHint="Goes back to step 1" onPress={() => cook("top")} />;
  return (
    <Screen
      hero={<CupTarget><View collapsable={false}><HeroArt name={`recipe-${recipe.id}`} height={height} foot={melts ? 130 : 0} /></View></CupTarget>}
      header={<Header />}
      scrollRef={scroll}
      onScroll={(e) => { moved.current = e.nativeEvent.contentOffset.y; }}
      contentStyle={{ gap: space.xl, paddingTop: melts ? 0 : space.md, marginTop: melts ? -70 : 0 }}
      footer={
        <ButtonRow>
          {!tight && again}
          <Button label={v.start.label} note={large ? undefined : work} disabled={!v.start.enabled} onPress={() => cook("here")} style={{ flex: 1 }} />
        </ButtonRow>
      }
    >
      <View>
        <Display max={60}>{recipe.name}</Display>
        {/* A running pot comes before anything that can wait, and with large text only the name comes before it. */}
        {large && <LiveTimer />}
        <Txt color="muted">{recipe.desc}</Txt>
        {large && <Txt color="muted">{work}</Txt>}
      </View>
      {!large && <LiveTimer />}
      {tight && again}
      <Missing S={S} recipe={recipe} />
      {advised && last}
      {locked
        ? <Row title={chosenWords(S, v.options)} value="Change" onPress={ask} />
        : <MainOptions S={S} options={v.options} change={change} />}
      {warnings.map((n) => (
        <Notice key={n.title} kind={n.kind} title={n.title} text={n.text}>
          {n.text.includes("Learn → Safety") && <Button kind="soft" haptic="none" label="Open Safety" onPress={() => openPage("/learn/safety")} />}
        </Notice>
      ))}
      <Amounts v={v} />
      {!advised && last}
      <View>
        {!locked && <MoreOptions S={S} options={v.options} change={change} froths={recipe.froth !== "none"} tip={tip} onOpen={show} />}
        <Row title="Steps in" trailing={<LangSwitch fit />} />
      </View>
    </Screen>
  );
}
