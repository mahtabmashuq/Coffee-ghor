import { useEffect } from "react";
import { Easing, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { G, Path, Rect } from "react-native-svg";

import { recipeById, type MokaSize } from "@/core/index.ts";
import { INSIDE, Rim, VesselBack, brew, drinkOf, rimColor } from "@/drinks/vessel";
import { JUG, JugBack, PotBack, PotFront, PotLid, tubAt, tubFill } from "@/scenes/parts";
import { Kitchen, Move, Still, useStage, type KitchenProps } from "@/scenes/stage";
import { motion } from "@/theme";

/** Real pots, about 13 cm to 30 cm high, as a share of the largest. */
const POT: Record<MokaSize, number> = { 1: 0.44, 2: 0.52, 3: 0.58, 4: 0.64, 6: 0.75, 9: 0.87, 12: 1 };

/** Goes to a new size without bouncing, or at once with Reduce Motion. */
function useSize(to: number): SharedValue<number> {
  const reduced = useReducedMotion();
  const k = useSharedValue(to);
  useEffect(() => { k.value = reduced ? to : withTiming(to, { duration: motion.change, easing: Easing.bezier(0.22, 1, 0.36, 1) }); }, [k, to, reduced]);
  return k;
}

/** The same small espresso mug next to every size, so the difference can be seen. */
function Mug({ x }: { x: number }) {
  const { c } = useStage();
  const mug = drinkOf(recipeById("moka"));
  return (
    <>
      <Still box={[x - 26, -4, 54, 9]}><Rect x={x - 24} y={-3} width={48} height={7} rx={3.5} fill={c.counterEdge} /></Still>
      <Still box={[x - 34, -60, 80, 61]}><G transform={`translate(${x} 0)`}><VesselBack d={mug} c={c} solid /><Rim d={mug} color={rimColor(c, "new")} /></G></Still>
    </>
  );
}

function Pot({ k }: { k: SharedValue<number> }) {
  const { c } = useStage();
  return (
    <Move box={[-100, -216, 210, 222]} pivot={[0, 0]} pose={() => { "worklet"; return { sx: k.value, sy: k.value }; }}>
      <Rect x={-54} y={-3} width={112} height={7} rx={3.5} fill={c.counterEdge} />
      <PotBack c={c} /><PotFront c={c} /><PotLid c={c} />
    </Move>
  );
}

function Jug({ k, thick }: { k: SharedValue<number>; thick: number }) {
  const { c } = useStage();
  const w = tubAt(JUG, thick);
  return (
    <Move box={[-66, -130, 146, 136]} pivot={[0, 0]} pose={() => { "worklet"; return { sx: k.value, sy: k.value }; }}>
      <Rect x={-52} y={-3} width={108} height={7} rx={3.5} fill={c.counterEdge} />
      <JugBack c={c} />
      <Path d={tubFill(JUG, JUG.floor, JUG.h)} fill={INSIDE} />
      <Path d={tubFill(JUG, JUG.floor, thick)} fill={brew.milk} />
      <Rect x={-w} y={-thick - 2} width={w * 2} height={3} fill={brew.foam} />
    </Move>
  );
}

export function PotSizeScene({ size, ...box }: KitchenProps & { size: MokaSize }) {
  const k = useSize(POT[size]);
  return <Kitchen {...box} reach={{ left: 118, right: 186, top: 216 }}><Pot k={k} /><Mug x={138} /></Kitchen>;
}

export function JugSizeScene({ ml, ...box }: KitchenProps & { ml: number }) {
  // Volume grows with the cube of the height. An odd size from an old save stays inside the picture.
  const k = useSize(Math.min(1, Math.max(0.6, Math.cbrt(ml / 1000))));
  return <Kitchen {...box} reach={{ left: 104, right: 180, top: 136 }}><Jug k={k} thick={JUG.h * 0.43} /><Mug x={122} /></Kitchen>;
}
