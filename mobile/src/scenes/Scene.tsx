import { memo, useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, { Easing, FadeIn, FadeInRight, FadeOut, useReducedMotion, type SharedValue } from "react-native-reanimated";

import type { Recipe, SceneId, SceneOptions } from "@/core/index.ts";
import { motion } from "@/theme";
import { FinishStand } from "@/drinks/Pour";
import { BlendScene, blendReach, ChillScene, chillReach, CreamScene, creamReach, GlassScene, glassReach, SpoonsScene, spoonsReach } from "./cold";
import * as hot from "./hot";
import { CrankScene, crankReach, GrindScene, grindReach, MeasureScene, measureReach } from "./prep";
import { Room, Stand, type KitchenProps, type Reach } from "./stage";

type SceneProps = KitchenProps & {
  a: SceneId;
  o?: SceneOptions;
  recipe: Recipe;
  /** The running timer, 0 to 1, or null when no timer runs. The scene follows it on the UI thread. */
  progress: SharedValue<number> | null;
  /** Where the last step was: 1 when it came from the left (Next), -1 for Back, 0 when the screen has just opened. */
  way?: 1 | -1 | 0;
};
const none: SceneOptions = {};

type Entry = { reach: Reach | ((o: SceneOptions) => Reach); Art: React.ComponentType<hot.Part> };
const SCENES: Record<Exclude<SceneId, "serve">, Entry> = {
  spoons: { reach: spoonsReach, Art: SpoonsScene },
  whip: { reach: hot.frothReach, Art: hot.WhipScene },
  glass: { reach: (o) => glassReach(o.n), Art: GlassScene },
  creamtop: { reach: (o) => creamReach(o.n), Art: CreamScene },
  kettle: { reach: hot.kettleReach, Art: hot.KettleScene },
  crank: { reach: crankReach, Art: CrankScene },
  grind: { reach: grindReach, Art: GrindScene },
  measure: { reach: measureReach, Art: MeasureScene },
  water: { reach: hot.waterReach, Art: hot.WaterScene },
  basket: { reach: hot.basketReach, Art: hot.BasketScene },
  sugar: { reach: hot.sugarReach, Art: hot.SugarScene },
  heat: { reach: hot.heatReach, Art: hot.HeatScene },
  brew: { reach: hot.brewReach, Art: hot.BrewScene },
  cool: { reach: hot.coolReach, Art: hot.CoolScene },
  cremina: { reach: hot.creminaReach, Art: hot.CreminaScene },
  again: { reach: (o) => hot.againReach(o.n), Art: hot.AgainScene },
  chill: { reach: chillReach, Art: ChillScene },
  blend: { reach: blendReach, Art: BlendScene },
  milk: { reach: hot.milkReach, Art: hot.MilkScene },
  froth: { reach: hot.frothReach, Art: hot.FrothScene },
};

/** The pot stays on the hob from one step to the next, so there it only changes in place. */
const PLACE: Partial<Record<SceneId, string>> = { heat: "hob", brew: "hob", water: "base", basket: "base", froth: "jug", whip: "jug" };

/** The kitchen for one step, edge to edge. The room stays; what stands on the counter leaves and the next thing arrives from the side you are going to. */
export const Scene = memo(function Scene({ a, o = none, recipe, progress, way = 0, ...kitchen }: SceneProps) {
  const reduced = useReducedMotion();
  const before = useRef(a), from = before.current;
  useEffect(() => { before.current = a; }, [a]);
  const same = PLACE[a] !== undefined && PLACE[a] === PLACE[from];
  const id = `${a} ${recipe.id} ${o.n} ${o.cold} ${o.low} ${o.thick}`;
  const enter = reduced || !way ? undefined
    : same ? FadeIn.duration(motion.change)
    : FadeInRight.duration(motion.arrive).easing(Easing.bezier(0.22, 1, 0.36, 1)).withInitialValues({ opacity: 0, transform: [{ translateX: way * 72 }] });
  const { reach, Art } = a === "serve" ? { reach: none as never, Art: null } : SCENES[a];
  return (
    <Room {...kitchen} moving={way !== 0}>
      <Animated.View key={id} entering={enter} exiting={reduced ? undefined : FadeOut.duration(motion.press)} style={StyleSheet.absoluteFill}>
        {Art ? <Stand {...kitchen} reach={typeof reach === "function" ? reach(o) : reach}><Art o={o} recipe={recipe} progress={progress} /></Stand> : <FinishStand recipe={recipe} rim="new" {...kitchen} />}
      </Animated.View>
    </Room>
  );
});
