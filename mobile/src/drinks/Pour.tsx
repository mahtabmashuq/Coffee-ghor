import { useEffect, useRef } from "react";
import { useAnimatedReaction } from "react-native-reanimated";
import { G, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import type { Recipe } from "@/core/index.ts";
import type { Palette } from "@/theme";
import { Contact, Steam, streamPath } from "@/scenes/parts";
import { flow, Move, Reveal, Room, seg, Stand, Still, useStage, type KitchenProps, type Reach } from "@/scenes/stage";
import { drinkOf, Extras, Liquid, Rim, rimBox, rimColor, Top, VesselBack, VesselFront, type Drink, type RimState } from "./vessel";

type PourProps = KitchenProps & {
  recipe: Recipe;
  /** What the rim becomes once the drink is poured. */
  rim: Exclude<RimState, "new">;
  poured?: boolean;
  /** Called once, when the drink is poured and its rim has turned. At once with Reduce Motion. */
  onDone?: () => void;
};

/** The finish: the drink pours in layer by layer, its rim turns from left to right, then enamel shards fall once. */
export function Pour(props: PourProps) {
  return <FinishScene {...props} />;
}

type FinishProps = KitchenProps & { recipe: Recipe; rim: RimState; onDone?: () => void; /** Already poured, on the last step: only the rim is left to turn. */ poured?: boolean };
const finishReach = (d: Drink): Reach => { const side = Math.max(52, d.w * 0.72 + 20); return { left: side, right: side, top: d.h + (d.kind === "glass" ? 36 : 46) }; };
export function FinishStand({ recipe, rim, onDone, poured, ...kitchen }: FinishProps) {
  const d = drinkOf(recipe);
  return <Stand reach={finishReach(d)} {...kitchen}><Finish d={d} rim={rim} onDone={onDone} full={poured} /></Stand>;
}
export function FinishScene(props: FinishProps) {
  const { width, height, counterHeight, topInset } = props;
  return <Room {...{ width, height, counterHeight, topInset }}><FinishStand {...props} /></Room>;
}

const LAYER = 480, GAP = 120, FIRST = 250;
function Finish({ d, rim, onDone, full = false }: { d: Drink; rim: RimState; onDone?: () => void; full?: boolean }) {
  const { c, enter, frame, still } = useStage();
  const n = d.bands.length, poured = full ? 60 : FIRST + n * (LAYER + GAP), turned = poured + 700;
  // Layers rise one after the other, with a breath between.
  const starts = d.bands.map((_, i) => FIRST + i * (LAYER + GAP)), marks = d.bands.map((b) => (b.to - d.floor) / (d.surface - d.floor));
  const level = () => {
    "worklet";
    if (full) return 1;
    let v = 0;
    for (let i = 0; i < marks.length; i++) v += (marks[i] - (i ? marks[i - 1] : 0)) * flow(enter.value, starts[i], starts[i] + LAYER);
    return v;
  };
  const wide = d.w + 60, box = [-wide / 2, -d.h - 40, wide, d.h + 41] as const, edge = rimBox(d);
  const at = (art: React.ReactNode) => <G transform={`translate(${d.dx} 0)`}>{art}</G>;
  const inBox = [d.dx - d.w / 2, -d.surface, d.w, d.surface - d.floor] as const;

  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const finish = () => done.current?.();
  useAnimatedReaction(() => enter.value >= turned, (now, before) => { if (now && !before) scheduleOnRN(finish); });

  return (
    <>
      <Contact from={d.dx - d.w * 0.42} to={d.dx + d.w * 0.46} />
      <Still box={box}>{at(<VesselBack d={d} c={c} />)}</Still>
      {!still && !full && d.bands.map((b, i) => <Stream key={i} x={d.dx} top={frame.y} to={-d.floor} color={b.color} from={starts[i]} />)}
      <Reveal box={inBox} from="bottom" amount={level}>{at(<Liquid d={d} />)}</Reveal>
      <Move box={box} pose={() => { "worklet"; const t = full ? 1 : seg(enter.value, poured - 120, poured + 380); return { y: -14 * (1 - t), o: t }; }}>{at(<><Extras d={d} c={c} /><Top d={d} c={c} /></>)}</Move>
      <Still box={box}>{at(<><VesselFront d={d} /><Rim d={d} color={rimColor(c, "new")} /></>)}</Still>
      {rim !== "new" && (
        <Reveal box={[edge.x + d.dx, edge.y, edge.w, edge.h]} from="left" amount={() => { "worklet"; return flow(enter.value, poured + 300, turned); }}>
          {at(<Rim d={d} color={rimColor(c, rim)} />)}
        </Reveal>
      )}
      {d.kind === "mug" && <Steam x={d.dx} y={-d.h - 8} n={2} k={0.62} slow o={() => { "worklet"; return flow(enter.value, poured, poured + 500); }} />}
      {rim !== "new" && !still && SHARDS.map((s, i) => <Shard key={i} s={s} five={rim === "five"} from={turned - 120 + (i % 5) * 70} />)}
    </>
  );
}

/** A stream from above the screen. It falls, runs while its layer rises, then its tail falls too. */
function Stream({ x, top, to, color, from }: { x: number; top: number; to: number; color: string; from: number }) {
  const { enter } = useStage();
  const h = to - top + 2, end = from + LAYER;
  return (
    <Move clip box={[x - 5, top - 2, 10, h]} pose={() => {
      "worklet";
      const t = enter.value, fall = flow(t, from - 200, from), tail = flow(t, end - 60, end + 140);
      return { y: -h * (1 - fall * fall) + h * tail * tail, o: t > from - 200 && t < end + 140 ? 1 : 0 };
    }}>
      <Path d={streamPath(x, top - 2, to, 8)} fill={color} />
    </Move>
  );
}

type ShardSpec = { x: number; rise: number; turn: number; color: (c: Palette, five: boolean) => string; cut: 0 | 1 };
const brown = (c: Palette) => c.mugRim, white = (c: Palette) => c.enamel, wood = (c: Palette) => c.counter, gold = (c: Palette, five: boolean) => (five ? c.reward : c.mugRim);
/** Flat chips of enamel, gold among them only for a five star cup. x is a share of the frame, rise is where each one starts to fall, as a share of the wall. */
const SHARDS: ShardSpec[] = [
  { x: -0.42, rise: 0.92, turn: 200, color: brown, cut: 0 }, { x: -0.33, rise: 0.7, turn: -150, color: white, cut: 1 }, { x: -0.26, rise: 0.98, turn: 120, color: gold, cut: 0 },
  { x: -0.19, rise: 0.82, turn: -220, color: wood, cut: 1 }, { x: -0.38, rise: 0.8, turn: 90, color: white, cut: 0 }, { x: 0.22, rise: 0.96, turn: 170, color: white, cut: 1 },
  { x: 0.3, rise: 0.76, turn: -120, color: brown, cut: 0 }, { x: 0.37, rise: 0.9, turn: 210, color: gold, cut: 1 }, { x: 0.43, rise: 0.72, turn: -170, color: wood, cut: 0 }, { x: 0.26, rise: 0.84, turn: 60, color: brown, cut: 1 },
];
function Shard({ s, five, from }: { s: ShardSpec; five: boolean; from: number }) {
  const { c, enter, frame } = useStage();
  const x = frame.x + frame.w * (0.5 + s.x), y = frame.y * s.rise, fall = -y - 2;
  return (
    <Move box={[x - 6, y - 6, 12, 12]} pose={() => {
      "worklet";
      const t = flow(enter.value, from, from + 1150), g = t * t;
      return { y: fall * g, turn: s.turn * t, o: t <= 0 ? 0 : 1 - flow(enter.value, from + 950, from + 1150) };
    }}>
      <Path d={s.cut ? `M${x - 5} ${y - 3}L${x + 5} ${y - 1}L${x - 1} ${y + 5}z` : `M${x - 5} ${y - 4}H${x + 4}L${x + 2} ${y + 3}H${x - 5}z`} fill={s.color(c, five)} />
    </Move>
  );
}
