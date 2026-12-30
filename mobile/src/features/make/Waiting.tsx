import { router } from "expo-router";
import { View } from "react-native";

import { goView, missing, recipeById, restart, setPeople, setupView, unrated, whenText, type DrinkId, type State } from "@/core/index.ts";
import { LiveTimer, useLiveTimer } from "@/features/LiveTimer";
import { moveOnce, openPage } from "@/lib/nav";
import { resumable, type Place } from "@/store/placeRules";
import { openDrink, usePlaces } from "@/store/places";
import { act, actOnDrink, usePages } from "@/store/store";
import { space } from "@/theme";
import { Group, Row } from "@/ui";
import { DrinkThumb } from "./Thumb";

/** The drink you are on, if it is part way, or null. The others that are part way are in store/places. */
export function partWay(S: State): { step: number; of: number } | null {
  if (S.view !== "setup" && S.view !== "cook") return null;
  const v = setupView(S);
  return v.resumeStep === null ? null : { step: v.resumeStep, of: v.stepCount };
}

const cook = (drink: DrinkId, change: (s: State) => State): void => moveOnce(() => {
  act(change);
  router.push({ pathname: "/cook/[id]", params: { id: drink } });
});

const DAY = 86_400_000;
/** The last drink made, one tap from being made again: only while it is still the usual, and only with everything in the house. */
function usual(S: State, now: number, page: (drink: DrinkId) => State): { drink: DrinkId; people: number; name: string; minutes: number } | null {
  const last = S.log.at(-1);
  if (!last || now - last.t > 14 * DAY) return null;
  const recipe = recipeById(last.d);
  if (missing(S, recipe).length) return null;
  const { minutes } = setupView(setPeople(page(last.d), last.n), recipe).plan;
  return { drink: last.d, people: last.n, name: recipe.name, minutes };
}

/** What was left unfinished: a timer, the recipes you were in the middle of, a cup to rate. Nothing at all when there is nothing. */
export function Waiting({ S, now }: { S: State; now: number }) {
  const timer = useLiveTimer(), places = usePlaces();
  const at = partWay(S), todo = unrated(S);
  const others = places.map((place: Place) => ({ place, at: resumable(S, place, now) })).filter((x) => x.at);
  // The timer opens its own step, so a row that would open the same one says nothing new.
  const same = (drink: string, step: number) => timer?.drink === drink && timer.step === step;
  const last = todo.length ? recipeById(todo[0].d).name : "";
  const when = todo.length ? whenText(todo[0].t, now).replace(/^(To|Yester)day$/, (d) => d.toLowerCase()) : "";
  const rows = [
    at && !same(S.drink, at.step) && (
      <Row
        key="resume" lead={<DrinkThumb drink={S.drink} />} title={`Resume ${recipeById(S.drink).name}`} note={`Step ${at.step + 1} of ${at.of}`}
        onPress={() => cook(S.drink, (s) => goView(s, "cook"))}
      />
    ),
    ...others.map(({ place: { drink, step }, at: a }) => !!a && !same(drink, step) && (
      <Row key={drink} lead={<DrinkThumb drink={drink} />} title={`Resume ${recipeById(drink).name}`} note={`Step ${a.step} of ${a.of}`} onPress={() => cook(drink, (s) => openDrink(s, drink))} />
    )),
    todo.length > 0 && (
      <Row
        key="rate" lead={<DrinkThumb drink={todo[0].d} />} title={todo.length > 1 ? `${todo.length} drinks to rate` : `Rate your ${last}`}
        note={todo.length > 1 ? `Start with the ${last} from ${when}` : `From ${when}`}
        onPress={() => openPage(`/rate/${todo[0].t}`)}
      />
    ),
  ].filter(Boolean);
  if (!timer && !rows.length) return null;
  return (
    <View style={{ paddingTop: space.md }}>
      <LiveTimer />
      {rows.length > 0 && <Group>{rows}</Group>}
    </View>
  );
}

/** The usual again, in one tap. It stands under the shelf, and only while nothing is waiting. */
export function Usual({ S, now }: { S: State; now: number }) {
  const timer = useLiveTimer(), places = usePlaces(), page = usePages();
  const again = partWay(S) || timer || places.some((x) => resumable(S, x, now)) ? null : usual(S, now, page);
  if (!again) return null;
  return (
    <Row
      icon="refresh" title={`${again.name} again`} note={`For ${again.people}, about ${again.minutes} min`}
      onPress={() => moveOnce(() => {
        actOnDrink(again.drink, (s) => restart(setPeople(s, again.people)));
        router.push({ pathname: "/cook/[id]", params: { id: again.drink } });
      })}
    />
  );
}
