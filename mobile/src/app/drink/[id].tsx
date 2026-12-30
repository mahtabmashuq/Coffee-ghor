import { Redirect, router, useLocalSearchParams } from "expo-router";
import { View, useWindowDimensions } from "react-native";

import { RECIPES, goView, restart, selectDrink, setupView, type Recipe, type State } from "@/core/index.ts";
import { Hero } from "@/features/make/Hero";
import { LastTime } from "@/features/make/LastTime";
import { moveOnce, openPage } from "@/lib/nav";
import { Options } from "@/features/make/Options";
import { RecipeTimer } from "@/features/make/Waiting";
import { drinkStatus } from "@/features/make/words";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, ButtonRow, Group, Header, Notice, Row, Screen, Txt, useTextScale } from "@/ui";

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
  // With large text or a very narrow phone the bar keeps only its one button, or it would cover the recipe.
  const { width } = useWindowDimensions();
  const large = useTextScale() >= 1.4, tight = large || width < 360;
  const v = setupView(S, recipe);
  const change = (next: (s: State) => State) => act((s) => next(picked(s, recipe)));
  const cook = (from: "top" | "here") => moveOnce(() => {
    // The recipe can have become shorter than the saved step, so only a step core offers is resumed.
    change((s) => (from === "top" || setupView(s, recipe).resumeStep === null ? restart(s) : goView(s, "cook")));
    router.push(`/cook/${recipe.id}`);
  });
  const bad = v.notes.filter((n) => n.kind === "bad"), notes = v.notes.filter((n) => n.kind !== "bad");
  const again = v.resumeStep !== null && <Button kind="soft" label="Start over" accessibilityHint="Goes back to step 1" onPress={() => cook("top")} />;
  return (
    <Screen
      nativeHeader header={<Header title={recipe.name} />}
      contentStyle={{ gap: space.lg }}
      footer={
        <ButtonRow>
          {!tight && again}
          <Button label={v.start.label} note={large ? undefined : v.start.note} disabled={!v.start.enabled} onPress={() => cook("here")} style={{ flex: 1 }} />
        </ButtonRow>
      }
    >
      <Hero recipe={recipe} status={drinkStatus(S, recipe)} />
      {large && <Txt color="muted" style={{ marginTop: -space.sm }}>{v.start.note}</Txt>}
      {tight && again}
      {bad.map((n) => (
        <Notice key={n.title} kind={n.kind} title={n.title} text={n.text}>
          <Button kind="soft" label="Open Pantry" onPress={() => router.dismissTo("/pantry")} />
        </Notice>
      ))}
      <RecipeTimer drink={recipe.id} />
      {v.last && <LastTime last={v.last} />}
      <Options S={S} options={v.options} change={change} />
      {notes.length > 0 && (
        <View style={{ gap: space.sm }}>
          {notes.map((n) => (
            <Notice key={n.title} kind={n.kind} title={n.title} text={n.text}>
              {n.text.includes("Learn → Safety") && <Button kind="soft" label="Open Safety" onPress={() => openPage("/learn/safety")} />}
            </Notice>
          ))}
        </View>
      )}
      <Group title="You'll need">
        {v.need.map((n) => <Row key={n.label} title={n.label} value={n.value} />)}
      </Group>
    </Screen>
  );
}
