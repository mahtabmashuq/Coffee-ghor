/** Kitchen things, drawn flat with the light from the left. Each stands on its own 0 0 unless it says otherwise. */
import type { ReactNode } from "react";
import { Circle, G, Path, Rect } from "react-native-svg";

import { brew, INSIDE } from "@/drinks/vessel";
import { palettes, type Palette } from "@/theme";
import { flow, Move, saw, seg, Still, sway, useStage, type Box } from "./stage";

/** Black parts that sit on metal: dark in both themes, because the metal stays light. */
export const SOLID = palettes.light.handle;

/** A trapezoid cut away vessel: half widths at the foot and the mouth. */
export type Tub = { foot: number; mouth: number; h: number; wall: number; floor: number };
export const tubAt = (t: Tub, y: number) => t.foot + ((t.mouth - t.foot) * y) / t.h - t.wall;
export const tubFill = (t: Tub, from: number, to: number) => `M${-tubAt(t, to)} ${-to}H${tubAt(t, to)}L${tubAt(t, from)} ${-from}H${-tubAt(t, from)}z`;
const tubShell = (t: Tub) => `M${-t.mouth} ${-t.h}H${t.mouth}L${t.foot} 0H${-t.foot}z`;

/** Something dark under a thing, so that it stands on the counter instead of hovering. */
export function Contact({ from, to }: { from: number; to: number }) {
  const { c } = useStage();
  return <Still box={[from - 2, -4, to - from + 4, 9]}><Rect x={from} y={-3} width={to - from} height={7} rx={3.5} fill={c.counterEdge} /></Still>;
}

/* ---------- Hob ---------- */
export const GRATE = 57;
export type Heat = "low" | "med" | "high";
export function Hob({ heat, x = 0, lightAt = 0 }: { heat: Heat; x?: number; /** When the flames catch, ms. */ lightAt?: number }) {
  const { c, clock, enter, still } = useStage();
  const size = { low: 0.55, med: 0.86, high: 1.12 }[heat], turn = { low: -70, med: 0, high: 70 }[heat];
  const flames = (odd: 0 | 1) => [0, 1, 2, 3, 4, 5].filter((i) => i % 2 === odd).map((i) => {
    const fx = x - 30 + i * 12, y = -33, h = (i % 2 ? 16 : 19) * size, w = heat === "low" ? 4.6 : 5.6;
    return (
      <G key={i}>
        <Path d={`M${fx - w} ${y}Q${fx - w} ${y - h * 0.6} ${fx} ${y - h}Q${fx + w} ${y - h * 0.6} ${fx + w} ${y}z`} fill={c.flame} />
        <Path d={`M${fx - 3} ${y}Q${fx - 2.6} ${y - h * 0.32} ${fx} ${y - h * 0.52}Q${fx + 2.6} ${y - h * 0.32} ${fx + 3} ${y}z`} fill={c.flameBase} />
      </G>
    );
  });
  const lit = (phase: number, turns: number) => () => {
    "worklet";
    const on = seg(enter.value, lightAt, lightAt + 420);
    return { sy: on * (still ? 1 : 1 + 0.1 * sway(clock.value, turns, phase)), o: on > 0 ? 1 : 0 };
  };
  const box: Box = [x - 40, -57, 80, 26];
  return (
    <>
      <Contact from={x - 113} to={x + 113} />
      <Still box={[x - 120, -61, 240, 62]}>
        <Path d={`M${x - 81} -54H${x + 81}M${x - 69} -54V-26M${x + 69} -54V-26`} stroke={c.hob} strokeWidth={6} fill="none" strokeLinejoin="round" />
        <Rect x={x - 41} y={-34} width={82} height={7} fill={c.hob} />
        <Rect x={x - 117} y={-28} width={234} height={28} fill={c.metal} />
        <Rect x={x + 67} y={-28} width={50} height={28} fill={c.metal2} />
        {[-70, 0, 70].map((a) => { const r = (a * Math.PI) / 180; return <Circle key={a} cx={x + 92 + Math.sin(r) * 11.4} cy={-12 - Math.cos(r) * 11.4} r={1.3 + (a + 70) / 90} fill={c.metal} />; })}
      </Still>
      <Move box={box} pivot={[x, -33]} pose={lit(0, 18)}>{flames(0)}</Move>
      <Move box={box} pivot={[x, -33]} pose={lit(0.3, 15)}>{flames(1)}</Move>
      <Move box={[x + 83, -21, 18, 18]} pivot={[x + 92, -12]} pose={() => { "worklet"; return { turn: -130 + (130 + turn) * seg(enter.value, lightAt - 300, lightAt + 200) }; }}>
        <Circle cx={x + 92} cy={-12} r={7.6} fill={SOLID} /><Path d={`M${x + 92} -12V-17`} stroke={c.enamel} strokeWidth={2.6} strokeLinecap="round" />
      </Move>
    </>
  );
}

/* ---------- The pot: aluminium, with the mark's proportions. Base 0 to -72, waist, chamber -84 to -158 ---------- */
export function PotBack({ c, cut = false }: { c: Palette; cut?: boolean }) {
  return (
    <>
      <Path d="M46 -146H92L82 -92" fill="none" stroke={c.handle} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M-52 -158L-82 -150L-46 -120z" fill={c.metalMid} />
      <Path d="M-34 -84H34L52 -158H-52z" fill={c.metal} />
      {cut ? <Path d="M-28.500 -90H28.500L43.500 -152H-43.500z" fill={c.glass} /> : <Path d="M-34 -84H-13L-20 -158H-52z" fill={c.metalMid} />}
      <Path d="M-34 -72H34L52 0H-52z" fill={c.metal} />
      <Path d="M-34 -72H-14L-20 0H-52z" fill={c.metalMid} />
      <Path d="M14 -72H34L52 0H22z" fill={c.metal2} />
      <Circle cx={0} cy={-36} r={5.5} fill={brew.crema} /><Circle cx={0} cy={-36} r={2.2} fill={SOLID} />
      <Rect x={-39} y={-86} width={78} height={15} rx={3} fill={c.metal2} /><Rect x={-39} y={-86} width={48} height={15} rx={3} fill={c.metalMid} />
    </>
  );
}
export function PotFront({ c, cut = false }: { c: Palette; cut?: boolean }) {
  return (
    <>
      {cut && <Path d="M-6.500 -88h13l-3 -51h-7z" fill={c.metal2} />}
      {cut && <Rect x={-6} y={-141} width={12} height={5} rx={1} fill={c.metal} />}
      <Path d="M18 -84H34L52 -158H30z" fill={c.metal2} opacity={cut ? 0.5 : 1} />
      <Rect x={-55} y={-161} width={110} height={6} rx={3} fill={cut ? c.metalMid : c.metal2} />
    </>
  );
}
/** The lid hangs on the hinge at the handle side. `open` in degrees. */
export function PotLid({ c, open = 0 }: { c: Palette; open?: number }) {
  return (
    <G transform={`translate(54 -159) rotate(${open})`}>
      <Path d="M-108 0L-54 -40L0 0z" fill={c.metalMid} /><Path d="M-54 -40L0 0H-34z" fill={c.metal2} />
      <Path d="M-60 -38h12v-12h4v-9h-20v9h4z" fill={c.handle} />
      <Rect x={-6} y={-3} width={9} height={7} rx={2} fill={c.handle} />
    </G>
  );
}

/** The bottom half on its own, cut away. The safety valve is on the right. */
export const BASE: Tub = { foot: 52, mouth: 34, h: 72, wall: 7, floor: 5 };
export const VALVE = 45;
export const waterLine = VALVE - 8;
export function BaseBack({ c }: { c: Palette }) {
  return (
    <>
      <Rect x={37} y={-VALVE - 5} width={14} height={10} fill={brew.crema} /><Rect x={49} y={-VALVE - 7} width={5} height={14} rx={1.5} fill={brew.toffee} />
      <Path d={tubShell(BASE)} fill={c.metal} /><Path d="M24 -72H34L52 0H36z" fill={c.metal2} />
      <Path d={tubFill(BASE, BASE.floor, 72)} fill={c.glass} /><Rect x={-37} y={-77} width={74} height={6} rx={2} fill={c.metalMid} />
    </>
  );
}

/* ---------- Kettle: enamel, spout to the right ---------- */
export function Kettle({ c }: { c: Palette }) {
  return (
    <>
      <Path d="M-42 -62C-46 -126 46 -126 42 -62" fill="none" stroke={c.handle} strokeWidth={9} strokeLinecap="round" />
      <Path d="M40 -12L99 -72L86 -83L38 -50z" fill={c.enamelShade} />
      <Path d="M-50 0H50Q62 -6 60 -26C57 -58 36 -76 0 -76S-57 -58 -60 -26Q-62 -6 -50 0z" fill={c.enamel} />
      <Path d="M24 0H50Q62 -6 60 -26C57 -54 42 -70 17 -75Q36 -40 24 0z" fill={c.enamelShade} />
      <Rect x={-23} y={-81} width={46} height={8} rx={4} fill={c.enamelShade} /><Circle cx={0} cy={-86} r={6.5} fill={c.handle} />
    </>
  );
}

/* ---------- Tap: stands on the counter, arches to the right ---------- */
export function Tap({ c, x, h, over }: { c: Palette; x: number; h: number; over: number }) {
  const arch = (dx: number) => `M${x + dx} 0V${-h + 30 + dx}Q${x + dx} ${-h + dx} ${x + 30} ${-h + dx}H${x + over - 24}Q${x + over + dx} ${-h + dx} ${x + over + dx} ${-h + 26}V${-h + 40}`;
  return (
    <>
      <Path d={arch(0)} fill="none" stroke={c.metal2} strokeWidth={15} />
      <Path d={arch(-2.5)} fill="none" stroke={c.metal} strokeWidth={8} />
      <Path d={`M${x} -62L${x - 28} -72`} stroke={c.handle} strokeWidth={9} strokeLinecap="round" />
      <Rect x={x - 12} y={-72} width={24} height={20} rx={3} fill={c.metal2} /><Rect x={x - 12} y={-72} width={13} height={20} rx={3} fill={c.metal} />
      <Rect x={x - 19} y={-9} width={38} height={9} rx={3} fill={c.metal2} /><Rect x={x - 19} y={-9} width={22} height={9} rx={3} fill={c.metal} />
      <Rect x={x + over - 10} y={-h + 36} width={20} height={8} rx={2} fill={c.metal2} />
    </>
  );
}

/* ---------- Your hand: a blue oven mitt on a white sleeve, always reaching in from the edge of the screen ---------- */
/** An arm that grips at gx gy and leaves on one side. `slope` is how far it drops over its length, `k` its size. */
export function useArm(gx: number, gy: number, side: "left" | "right", slope = 0.1, k = 1) {
  const { frame, c } = useStage();
  const len = Math.max(90, (side === "right" ? frame.x + frame.w - gx : gx - frame.x) + 140), drop = len * slope;
  const box: Box = [side === "right" ? gx - 30 * k : gx - len, gy - 34 * k + Math.min(0, drop), len + 30 * k, 68 * k + Math.abs(drop)];
  const l = len / k, d = drop / k;
  const art = (
    <G transform={`translate(${gx} ${gy}) scale(${side === "right" ? k : -k} ${k})`}>
      <Path d={`M30 -15L${l} ${d - 24}V${d + 26}L30 17z`} fill={c.enamel} />
      <Path d={`M30 6L${l} ${d + 8}V${d + 26}L30 17z`} fill={c.enamelShade} />
      <Path d="M-8 -21Q4 -24 32 -17V19L12 21Q-8 24 -16 18Q-22 12 -21 -2Q-20 -18 -8 -21z" fill={c.mugRim} />
      <Path d="M-20 9Q-4 15 32 9V19L12 21Q-8 24 -16 18Q-19 15 -20 9z" fill={c.markShade} />
      <Path d="M24 -3H-3" stroke={c.markShade} strokeWidth={14} strokeLinecap="round" /><Path d="M26 -6H-3" stroke={c.mugRim} strokeWidth={14} strokeLinecap="round" />
      <Rect x={29} y={-20} width={9} height={41} rx={3} fill={c.enamelShade} />
    </G>
  );
  return { box, art };
}
/** A box that holds both. */
export function around(a: Box, b: Box): Box {
  const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
}

/* ---------- Small things ---------- */
/** A spoon with its bowl at x y, handle up to the right, carrying a heap. The hand grips at `spoonGrip`. */
export const spoonGrip = (x: number, y: number) => [x + 72, y - 20] as const;
export function Spoon({ c, x, y, load, k = 1 }: { c: Palette; x: number; y: number; load?: string; k?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Path d="M14 -2L98 -28" stroke={c.metalMid} strokeWidth={5.5} strokeLinecap="round" />
      {load === brew.coffee ? <Grounds x={0} w={34} h={13} y={-3} /> : load && <Path d="M-17 -3Q-10 -15 0 -15T17 -3z" fill={load} />}
      <Path d="M-20 -4H20Q17 9 0 9T-20 -4z" fill={c.metal2} /><Path d="M-20 -4H4Q2 8 -6 8.600Q-17 7 -20 -4z" fill={c.metalMid} />
    </G>
  );
}

export function Bean({ x, y, turn, k = 1 }: { x: number; y: number; turn: number; k?: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
      <Path d="M-8 0C-8 -7.500 8 -7.500 8 0S-8 7.500 -8 0z" fill={brew.grounds} /><Path d="M-8 0Q-2 -2 0 0T8 0C8 7.500 -8 7.500 -8 0z" fill={brew.coffee} />
      <Path d="M-6.500 .8Q-2 -2 0 0T6.500 -.8" stroke={brew.crema} strokeWidth={1.5} fill="none" />
    </G>
  );
}

/** A heap of ground coffee, lit from the left. */
export function Grounds({ x, w, h, y = 0 }: { x: number; w: number; h: number; y?: number }) {
  const r = w / 2;
  return (
    <>
      <Path d={`M${x - r} ${y}Q${x - r * 0.44} ${y - h} ${x} ${y - h}T${x + r} ${y}z`} fill={brew.grounds} />
      <Path d={`M${x + r * 0.1} ${y - h}Q${x + r * 0.5} ${y - h} ${x + r} ${y}H${x + r * 0.3}Q${x + r * 0.44} ${y - h * 0.5} ${x + r * 0.1} ${y - h}z`} fill={brew.coffee} />
    </>
  );
}
/** Loose coffee in the air has to show against the night wall too. */
export const loose = (c: Palette) => (c.wall === palettes.dark.wall ? brew.crema : brew.coffee);

/** Loose grains between a spoon and what it fills. */
export function Grains({ x, y, h, color }: { x: number; y: number; h: number; color: string }) {
  const { enter } = useStage();
  return (
    <Move box={[x - 14, y - 4, 28, h + 20]} pose={() => { "worklet"; const t = enter.value < 2600 ? saw(enter.value / 520, 1) : 0; return { y: 10 * t, o: 1 - 0.6 * t }; }}>
      {[[-7, 0.1], [4, 0.24], [-2, 0.45], [8, 0.6], [-6, 0.74], [2, 0.92]].map(([dx, t]) => <Circle key={t} cx={x + dx} cy={y + h * t} r={2.4} fill={color} />)}
    </Move>
  );
}

export function Steam({ x, y, n = 2, k = 1, o, slow = false }: { x: number; y: number; n?: 1 | 2 | 3; k?: number; /** Extra fade, a worklet. */ o?: () => number; slow?: boolean }) {
  return <>{Array.from({ length: n }, (_, i) => <Wisp key={i} x={x + (i - (n - 1) / 2) * 20 * k} y={y - (i % 2) * 12 * k} k={k * (i % 2 ? 1.12 : 0.92)} phase={0.42 + i * 0.29} o={o} slow={slow} />)}</>;
}
function Wisp({ x, y, k, phase, o, slow }: { x: number; y: number; k: number; phase: number; o?: () => number; slow: boolean }) {
  const { c, clock } = useStage(), turns = slow ? 3 : 4;
  return (
    <Move box={[x - 14 * k, y - 36 * k, 28 * k, 42 * k]} pose={() => {
      "worklet";
      const t = saw(clock.value, turns, phase);
      return { y: 8 - 18 * t, o: Math.sin(t * Math.PI) * (o ? o() : 1) };
    }}>
      <Path d={`M${x} ${y}c${-14 * k} ${-11 * k} ${13 * k} ${-18 * k} 0 ${-30 * k}`} fill="none" stroke={c.steam} strokeWidth={6 * k} strokeLinecap="round" />
    </Move>
  );
}

/** Small bubbles that come up and go. */
export function Bubbles({ at, color, r = 3, rise = 10, turns = 7 }: { at: readonly (readonly [number, number])[]; color: string; r?: number; rise?: number; turns?: number }) {
  const { clock } = useStage();
  const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
  const box: Box = [Math.min(...xs) - r - 1, Math.min(...ys) - r - 1, Math.max(...xs) - Math.min(...xs) + 2 * r + 2, Math.max(...ys) - Math.min(...ys) + 2 * r + 2];
  const set = (odd: 0 | 1) => at.filter((_, i) => i % 2 === odd).map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={r * (i % 2 ? 0.7 : 1)} fill={color} />);
  const pose = (phase: number) => () => { "worklet"; const t = saw(clock.value, turns, phase); return { y: rise * (0.5 - t), o: Math.min(1, 4 * (1 - t), 5 * t) }; };
  return <><Move box={box} pose={pose(0.5)}>{set(0)}</Move><Move box={box} pose={pose(0)}>{set(1)}</Move></>;
}

/** Milk thermometer, bulb at x y, leaning by `lean` degrees. `warm` (a worklet) is 0 to 1; the notch is at `mark`. */
export function Thermometer({ x, y, lean = 0, warm, mark }: { x: number; y: number; lean?: number; warm: () => number; mark: number }) {
  const { c } = useStage();
  const long = 104, span = 78, r = (lean * Math.PI) / 180, ex = x + Math.sin(r) * long, ey = y - Math.cos(r) * long;
  const box: Box = [Math.min(x, ex) - 16, Math.min(y, ey) - 16, Math.abs(ex - x) + 32, Math.abs(ey - y) + 32];
  const lay = `translate(${x} ${y}) rotate(${lean})`;
  return (
    <>
      <Still box={box}>
        <G transform={lay}>
          <Rect x={-7.5} y={-long} width={15} height={long} rx={7.5} fill={c.enamel} /><Circle r={11} fill={c.enamel} />
          <Path d={`M2 ${-long + 1}Q7.500 ${-long + 2} 7.500 ${-long + 9}V-8L2 -10z`} fill={c.enamelShade} />
          <Rect x={-2.5} y={-12 - span} width={5} height={span} rx={2.5} fill={c.enamelShade} />
          <Circle r={7} fill={palettes.light.door} />
          <Path d={`M-7.500 ${-12 - span * mark}h15`} stroke={SOLID} strokeWidth={3} />
        </G>
      </Still>
      <Column x={x} y={y} lean={lean} span={span + 8} warm={warm} />
    </>
  );
}
function Column({ x, y, lean, span, warm }: { x: number; y: number; lean: number; span: number; warm: () => number }) {
  const h = span + 4;
  return (
    <Move box={[x - 3, y - h, 6, h]} pivot={[x, y]} pose={() => { "worklet"; return { turn: lean, sy: Math.min(1, Math.max(0.08, warm())) }; }}>
      <Rect x={x - 2.5} y={y - h} width={5} height={h} fill={palettes.light.door} />
    </Move>
  );
}

/** A stream from y to `to`, let down from the top, then cut off. */
export function streamPath(x: number, y: number, to: number, w: number): string {
  return `M${x - w / 2} ${y}H${x + w / 2}L${x + w * 0.36} ${to}H${x - w * 0.36}z`;
}

/** The enamel milk jug everyone froths in, cut away. Spout left, handle right. */
export const JUG: Tub = { foot: 50, mouth: 41, h: 122, wall: 7, floor: 8 };
export function JugBack({ c }: { c: Palette }) {
  return (
    <>
      <Path d="M40 -100H66Q76 -100 74 -88L66 -40Q64 -30 54 -30H44" fill="none" stroke={c.metal2} strokeWidth={11} strokeLinejoin="round" />
      <Path d="M-41 -122L-60 -126L-43 -98z" fill={c.metalMid} />
      <Path d={tubShell(JUG)} fill={c.metal} /><Path d="M26 -122H41L50 0H32z" fill={c.metal2} />
      <Path d={tubFill(JUG, JUG.floor, JUG.h)} fill={INSIDE} />
    </>
  );
}

/** The frother: dark handle, thin shaft, spinning whisk at x y. */
export function Frother({ c, x, y }: { c: Palette; x: number; y: number }) {
  return (
    <>
      <Rect x={x - 1.8} y={y - 92} width={3.6} height={90} fill={c.metal2} />
      <Rect x={x - 9} y={y - 152} width={18} height={66} rx={5} fill={c.handle} /><Rect x={x - 9} y={y - 100} width={18} height={5} fill={c.metal2} />
    </>
  );
}
export function Whisk({ x, y, on }: { x: number; y: number; on: boolean }) {
  const { c, clock, still } = useStage();
  return (
    <Move box={[x - 14, y - 7, 28, 14]} pivot={[x, y]} pose={() => { "worklet"; return { sx: still || !on ? 1 : 0.65 + 0.35 * sway(clock.value, 90) }; }}>
      <Path d={`M${x - 11} ${y}C${x - 11} ${y - 7} ${x + 11} ${y - 7} ${x + 11} ${y}S${x - 11} ${y + 7} ${x - 11} ${y}z`} fill="none" stroke={c.metal2} strokeWidth={3} />
    </Move>
  );
}

export function Drop({ children, box, from, by = 60 }: { children: ReactNode; box: Box; from: number; by?: number }) {
  const { enter } = useStage();
  return <Move box={box} pose={() => { "worklet"; const t = flow(enter.value, from, from + 320); return { y: -by * (1 - t * t), o: t > 0 ? 1 : 0 }; }}>{children}</Move>;
}
