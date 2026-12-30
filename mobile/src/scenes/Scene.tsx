import { memo } from "react";
import type { SharedValue } from "react-native-reanimated";

import type { Recipe, SceneId, SceneOptions } from "@/core/index.ts";
import { FinishScene } from "@/drinks/Pour";
import { BlendScene, blendReach, ChillScene, chillReach, CreamScene, creamReach, GlassScene, glassReach, SpoonsScene, spoonsReach } from "./cold";
import * as hot from "./hot";
import { CrankScene, crankReach, GrindScene, grindReach, MeasureScene, measureReach } from "./prep";
import { Kitchen, type KitchenProps, type Reach } from "./stage";

type SceneProps = KitchenProps & {
  a: SceneId;
  o?: SceneOptions;
  recipe: Recipe;
  /** The running timer, 0 to 1, or null when no timer runs. The scene follows it on the UI thread. */
  progress: SharedValue<number> | null;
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

/** The kitchen for one step, edge to edge. Decorative: the step's own words say what to do. */
export const Scene = memo(function Scene({ a, o = none, recipe, progress, ...kitchen }: SceneProps) {
  if (a === "serve") return <FinishScene key={recipe.id} recipe={recipe} rim="new" {...kitchen} />;
  const { reach, Art } = SCENES[a];
  return (
    <Kitchen key={`${a} ${recipe.id} ${o.n} ${o.cold} ${o.low} ${o.thick}`} reach={typeof reach === "function" ? reach(o) : reach} {...kitchen}>
      <Art o={o} recipe={recipe} progress={progress} />
    </Kitchen>
  );
});
