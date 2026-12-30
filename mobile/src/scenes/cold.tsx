/** Whipped coffee, iced glasses and frappes. */
import type { ReactNode } from "react";
import { Circle, G, Path, Rect } from "react-native-svg";

import { recipeById } from "@/core/index.ts";
import { brew, drinkOf, Ice, INSIDE, layersOf, Rim, rimColor, slice, Top, VesselBack, VesselFront } from "@/drinks/vessel";
import type { Part } from "./hot";
import { around, Contact, Drop, Grounds, JUG, JugBack, SOLID, Spoon, spoonGrip, Steam, Thermometer, tubFill, useArm, type Tub } from "./parts";
import { flow, Group, mix, Move, Reveal, seg, Still, sway, useAlong, useStage, type Reach } from "./stage";

/* ---------- equal spoons of coffee, sugar and hot water ---------- */
export const spoonsReach: Reach = { left: 184, right: 176, top: 152 };
export function SpoonsScene() {
  const { c, enter } = useStage();
  const cols = [brew.coffee, brew.foam, c.water], x0 = 96, each = 17;
  return (
    <>
      <Contact from={x0 - 52} to={x0 + 54} />
      <Still box={[x0 - 64, -130, 144, 131]}><G transform={`translate(${x0} 0)`}><JugBack c={c} /></G></Still>
      {cols.map((col, i) => (
        <Reveal key={i} box={[x0 - 46, -JUG.floor - (i + 1) * each, 92, each + 0.4]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 700 + i * 620, 1150 + i * 620); }}>
          <G transform={`translate(${x0} 0)`}><Path d={tubFill(JUG, JUG.floor + i * each - 0.5, JUG.floor + (i + 1) * each)} fill={col} /></G>
        </Reveal>
      ))}
      {cols.map((col, i) => {
        const x = -152 + i * 76;
        return <Drop key={i} box={[x - 28, -36, 80, 37]} from={i * 160} by={24}><Tablespoon x={x} load={col} /></Drop>;
      })}
      <Steam x={0} y={-40} n={2} k={0.7} />
    </>
  );
}
/** Lying on the counter, seen from the side. */
function Tablespoon({ x, load }: { x: number; load: string }) {
  const { c } = useStage();
  return (
    <G transform={`translate(${x} -14)`}>
      <Path d="M20 -2L46 -6" stroke={c.metalMid} strokeWidth={6} strokeLinecap="round" />
      {load === brew.coffee ? <Grounds x={0} w={42} h={17} y={-4} /> : <Path d="M-21 -4Q-13 -20 0 -20T21 -4z" fill={load} />}<Path d="M-25 -5H25Q21 14 0 14T-25 -5z" fill={c.metal2} /><Path d="M-25 -5H6Q3 13 -7 13.600Q-21 10 -25 -5z" fill={c.metalMid} />
    </G>
  );
}

/* ---------- glasses ---------- */
const glass = drinkOf(recipeById("dalgona"));
const MILK = 58;
const CUBES = [[-8, -17, -12], [8, -31, 20], [-7, -46, 34], [8, -60, -8]] as const;
export const rowOf = (n: number | undefined) => ({ 1: [0], 2: [-42, 42], 3: [-78, 0, 78] })[Math.min(3, Math.max(1, n ?? 2)) as 1 | 2 | 3];
export const glassReach = (n: number | undefined): Reach => { const w = rowOf(n).at(-1)! + 40; return { left: w + 64, right: w, top: 128 }; };
export const creamReach = (n: number | undefined): Reach => { const w = rowOf(n).at(-1)! + 40; return { left: w, right: w + 60, top: 186 }; };

export function GlassScene({ o }: Part) {
  const { c, enter } = useStage(), xs = rowOf(o.n), bx = xs[0] - 72;
  return (
    <>
      <Contact from={bx - 22} to={bx + 22} />
      <Still box={[bx - 28, -112, 56, 113]}><G transform={`translate(${bx} 0)`}><MilkBottle /></G></Still>
      {xs.map((x, i) => (
        <Glass key={x} x={x}>
          <Drop box={[x - 22, -74, 44, 72]} from={200 + i * 160} by={50}><G transform={`translate(${x} 0)`}>{CUBES.map(([x, y, a]) => <Ice key={y} x={x} y={y} turn={a} c={c} />)}</G></Drop>
          <Reveal box={[x - 28, -MILK, 56, MILK]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 900 + i * 260, 2300 + i * 260); }}>
            <G transform={`translate(${x} 0)`}><Path d={slice(glass.inner, glass.floor, MILK)} fill={brew.milk} />{CUBES.map(([x, y, a]) => <Ice key={y} x={x} y={y} turn={a} c={c} />)}</G>
          </Reveal>
          <Still box={[x - 34, -90, 68, 91]}><G transform={`translate(${x} 0)`}><Path d={`M${-glass.inner(MILK)} ${-MILK + 1}H${glass.inner(MILK)}`} stroke={brew.foam} strokeWidth={2} /><VesselFront d={glass} /><Rim d={glass} color={rimColor(c, "new")} /></G></Still>
        </Glass>
      ))}
    </>
  );
}
function Glass({ x, children }: { x: number; children: ReactNode }) {
  const { c } = useStage();
  return <><Contact from={x - 24} to={x + 24} /><Still box={[x - 34, -90, 68, 91]}><G transform={`translate(${x} 0)`}><VesselBack d={glass} c={c} /></G></Still>{children}</>;
}
function MilkBottle() {
  const { c } = useStage();
  return (
    <>
      <Path d="M-11 -100H11V-80Q22 -72 22 -58V-3Q22 0 19 0H-19Q-22 0 -22 -3V-58Q-22 -72 -11 -80z" fill={c.glass} />
      <Path d="M-18 -56H18V-4H-18z" fill={brew.milk} /><Path d="M8 -100H11V-80Q22 -72 22 -58V-3Q22 0 19 0H9V-70z" fill={c.metal2} opacity={0.35} />
      <Rect x={-13} y={-108} width={26} height={11} rx={3} fill={c.handle} />
    </>
  );
}

export function CreamScene({ o }: Part) {
  const { c, enter } = useStage(), xs = rowOf(o.n), last = xs[xs.length - 1];
  const sx = last, sy = -128, [gx, gy] = spoonGrip(sx, sy), arm = useArm(gx, gy, "right", 0.14);
  return (
    <>
      {xs.map((x, i) => (
        <Glass key={x} x={x}>
          <Still box={[x - 34, -90, 68, 91]}><G transform={`translate(${x} 0)`}><Path d={slice(glass.inner, glass.floor, 70)} fill={brew.milk} /><Ice x={-8} y={-30} turn={-12} c={c} /><Ice x={8} y={-46} turn={20} c={c} /></G></Still>
          <Drop box={[x - 34, -110, 68, 46]} from={700 + i * 420} by={26}><G transform={`translate(${x} 0)`}><Path d={slice(glass.inner, 66, glass.h)} fill={brew.whipped} /><Top d={glass} c={c} /></G></Drop>
          <Still box={[x - 34, -90, 68, 91]}><G transform={`translate(${x} 0)`}><VesselFront d={glass} /><Rim d={glass} color={rimColor(c, "new")} /></G></Still>
        </Glass>
      ))}
      <Move box={around([sx - 26, sy - 34, 130, 60], arm.box)} pivot={[gx, gy]} pose={() => {
        "worklet";
        const t = seg(enter.value, 0, 560), end = 700 + (xs.length - 1) * 420;
        return { x: 40 * (1 - t), y: -8 * (1 - t), turn: -16 * seg(enter.value, end - 200, end + 100) };
      }}>
        <Spoon c={c} x={sx} y={sy} load={brew.whipped} />{arm.art}
      </Move>
    </>
  );
}

/* ---------- chill the jug in ice water ---------- */
export const chillReach: Reach = { left: 122, right: 122, top: 190 };
const CAN: Tub = { foot: 38, mouth: 38, h: 124, wall: 6, floor: 6 };
export function ChillScene({ progress, recipe }: Part) {
  const { c, clock } = useStage();
  const t = useAlong(progress, 0.12, 300, 1400);
  const cubes = [[-88, -58, -12], [-58, -52, 22], [62, -57, 10], [90, -60, -20]] as const;
  const bob = (phase: number) => () => { "worklet"; return { y: 2.2 * sway(clock.value, 4, phase) }; };
  return (
    <>
      <Contact from={-80} to={80} />
      <Still box={[-116, -78, 232, 79]}>
        <Path d="M-112 -74H112Q104 0 78 0H-78Q-104 0 -112 -74z" fill={c.enamel} /><Path d="M88 -74H112Q104 0 78 0H58Q82 0 88 -74z" fill={c.enamelShade} />
        <Path d="M-104 -74H104Q96 -8 74 -8H-74Q-96 -8 -104 -74z" fill={INSIDE} /><Path d="M-101.500 -56H101.500Q94 -8 74 -8H-74Q-94 -8 -101.500 -56z" fill={c.water} />
      </Still>
      <Still box={[-60, -140, 124, 133]}>
        <G transform="translate(0 -8)">
          <Path d="M36 -108H54Q60 -108 60 -102V-74Q60 -68 54 -68H36" fill="none" stroke={c.metal2} strokeWidth={9} />
          <Path d="M-38 -124L-54 -128L-38 -104z" fill={c.metalMid} /><Path d="M-38 -124H38V0H-38z" fill={c.metal} /><Path d="M24 -124H38V0H24z" fill={c.metal2} />
          <Path d={tubFill(CAN, CAN.floor, 124)} fill={INSIDE} /><Path d={tubFill(CAN, CAN.floor, 86)} fill={recipe.cocoa ? brew.choc : brew.coffee} />
        </G>
      </Still>
      <Thermometer x={-10} y={-40} lean={9} mark={0.22} warm={() => { "worklet"; return mix(0.95, 0.2, t.value); }} />
      <Move box={[-104, -80, 208, 48]} pose={bob(0)}>{cubes.filter((_, i) => i % 2 === 0).map(([x, y, a]) => <Ice key={x} x={x} y={y} turn={a} k={1.35} c={c} />)}</Move>
      <Move box={[-104, -80, 208, 48]} pose={bob(0.4)}>{cubes.filter((_, i) => i % 2 === 1).map(([x, y, a]) => <Ice key={x} x={x} y={y} turn={a} k={1.35} c={c} />)}</Move>
      <Steam x={22} y={-142} n={2} k={0.9} o={() => { "worklet"; return Math.max(0, 1 - t.value * 1.6); }} />
    </>
  );
}

/* ---------- blender ---------- */
export const blendReach: Reach = { left: 88, right: 140, top: 214 };
const PITCHER: Tub = { foot: 38, mouth: 50, h: 122, wall: 5, floor: 6 };
export function BlendScene({ progress, recipe }: Part) {
  const { c, clock, enter, still } = useStage();
  const t = useAlong(progress, 0.12, 700, 1400);
  const frappe = recipe.frappe ? recipe : recipeById("fbutterscotch"), mixed = layersOf(frappe)[0].color, tall = drinkOf(frappe);
  const y0 = -52, at = `translate(-20 ${y0})`, top = 84;
  const spinning = () => { "worklet"; return still ? 0 : progress && progress.value > 0 && progress.value < 1 ? 1 : enter.value > 600 && enter.value < 3200 ? 1 : 0; };
  const ice = [[-22, 66, 12], [6, 74, -20], [24, 60, 34], [-8, 50, -8], [14, 38, 20]] as const;
  return (
    <>
      <Contact from={-66} to={26} /><Contact from={82} to={126} />
      <Group pose={() => { "worklet"; return { x: spinning() * 0.9 * sway(clock.value, 140) }; }}>
        <Still box={[-84, -192, 140, 193]}>
          <G transform={at}>
            <Path d="M46 -108H62Q70 -108 69 -100L63 -40Q62 -32 54 -32H42" fill="none" stroke={c.handle} strokeWidth={10} strokeLinejoin="round" />
            <Path d="M-50 -122H50L38 0H-38z" fill={c.glass} />
            <Path d={tubFill(PITCHER, PITCHER.floor, 34)} fill={brew.coffee} /><Path d={tubFill(PITCHER, 34, 62)} fill={brew.milk} />
            {ice.slice(0, 3).map(([x, y, a]) => <Ice key={x} x={x} y={-y} turn={a} k={1.2} c={c} />)}
          </G>
        </Still>
        <Move box={[-74, y0 - top, 108, top]} pose={() => { "worklet"; return { o: Math.min(1, t.value * 4) }; }}>
          <G transform={at}><Path d={tubFill(PITCHER, PITCHER.floor, top)} fill={mixed} /></G>
        </Move>
        <Move box={[-60, y0 - 90, 80, 72]} pivot={[-20, y0 - 54]} pose={() => { "worklet"; return { turn: spinning() * 360 * 24 * clock.value, o: Math.min(1, t.value * 4) * Math.max(0, 1 - t.value * 1.05) }; }}>
          <G transform={at}>{ice.map(([x, y, a]) => <Ice key={x} x={x * 0.8} y={-y * 0.9} turn={a} k={0.9} c={c} />)}</G>
        </Move>
        <Move box={[-62, y0 - 76, 84, 40]} pivot={[-20, y0 - 56]} pose={() => { "worklet"; return { sx: still ? 1 : spinning() ? sway(clock.value, 60) : 1, o: Math.min(1, t.value * 3) }; }}>
          <Path d={`M-54 ${y0 - 60}Q-20 ${y0 - 40} 14 ${y0 - 60}M-44 ${y0 - 46}Q-20 ${y0 - 34} 4 ${y0 - 46}`} stroke={brew.foam} strokeWidth={4} strokeLinecap="round" fill="none" />
        </Move>
        <Still box={[-84, -192, 140, 193]}>
          <G transform={at}>
            <Path d="M24 -122H50L38 0H18z" fill={c.metal2} opacity={0.35} />
            <Rect x={-54} y={-131} width={108} height={12} rx={4} fill={c.handle} /><Rect x={-14} y={-139} width={28} height={10} rx={3} fill={c.handle} />
          </G>
          <Path d="M-62 -52H22L30 0H-70z" fill={c.metal} /><Path d="M4 -52H22L30 0H10z" fill={c.metal2} /><Rect x={-62} y={-56} width={84} height={8} rx={2} fill={c.handle} />
          <Circle cx={-24} cy={-24} r={13} fill={SOLID} /><Path d="M-24 -24L-16 -32" stroke={c.enamel} strokeWidth={3.4} strokeLinecap="round" />
        </Still>
      </Group>
      <Still box={[70, -98, 68, 99]}><G transform="translate(104 0)"><VesselBack d={tall} c={c} /><VesselFront d={tall} /><Rim d={tall} color={rimColor(c, "new")} /></G></Still>
    </>
  );
}
