/** Getting the coffee ready: grinding and measuring. */
import { Circle, G, Path, Rect } from "react-native-svg";

import { brew, INSIDE } from "@/drinks/vessel";
import { around, Bean, Contact, Grains, Grounds, loose, SOLID, Spoon, spoonGrip, tubFill, useArm, type Tub } from "./parts";
import { flow, Move, Reveal, seg, Still, sway, useStage, type Reach } from "./stage";

const beansLeft = [[-150, -6, 12], [-134, -5, -24], [-118, -6, 40], [-142, -16, -40], [-125, -16, 16]] as const;
function LooseBeans() {
  return <Still box={[-164, -28, 60, 30]}>{beansLeft.map(([x, y, t]) => <Bean key={x} x={x} y={y} turn={t} />)}</Still>;
}

/* ---------- electric blade grinder ---------- */
export const grindReach: Reach = { left: 168, right: 168, top: 196 };
const DOME = "M-46 -84V-120Q-46 -158 -20 -158H20Q46 -158 46 -120V-84z";
const inDome = [[-26, -96, 20], [-8, -94, -40], [12, -96, 70], [29, -95, 10], [-18, -109, -60], [2, -108, 30], [21, -110, 100], [-6, -122, 10], [13, -123, -30]] as const;
export function GrindScene() {
  const { c, enter, still } = useStage();
  // Three short presses, like the step says.
  const press = () => { "worklet"; const t = flow(enter.value, 500, 3400) * 3; return still || t <= 0 || t >= 3 || t % 1 > 0.6 ? 0 : 1; };
  const done = () => { "worklet"; return flow(enter.value, 500, 3400); };
  return (
    <>
      <Contact from={-50} to={50} /><Contact from={90} to={160} />
      <LooseBeans />
      <Move box={[-58, -170, 116, 171]} pose={() => { "worklet"; return { x: press() * 1.6 * sway(enter.value / 90, 1) }; }}>
        <Path d={DOME} fill={c.glass} />
        <Path d="M-46 -84V-92Q-20 -98 0 -92T46 -92V-84z" fill={brew.grounds} />
        {inDome.map(([x, y, t]) => <Bean key={`${x}`} x={x} y={y} turn={t} k={0.95} />)}
        <Path d="M26 -157Q46 -152 46 -120V-84H34V-120Q34 -146 26 -157z" fill={c.metal2} opacity={0.4} />
        <Path d="M-48 -86H48L54 0H-54z" fill={c.metal} /><Path d="M22 -86H48L54 0H26z" fill={c.metal2} />
        <Rect x={-51} y={-90} width={102} height={9} rx={3} fill={c.handle} />
        <Circle cx={-6} cy={-44} r={11} fill={SOLID} />
      </Move>
      <Still box={[84, -24, 82, 25]}><Path d="M88 -20H162L150 0H100z" fill={c.enamel} /><Path d="M142 -20H162L150 0H136z" fill={c.enamelShade} /></Still>
      <Move box={[92, -50, 66, 32]} pivot={[125, -19]} pose={() => { "worklet"; const t = done(); return { sx: 0.35 + 0.65 * Math.sqrt(t), sy: t, o: t > 0 ? 1 : 0 }; }}><Grounds x={125} w={62} h={28} y={-19} /></Move>
    </>
  );
}

/* ---------- hand grinder ---------- */
export const crankReach: Reach = { left: 168, right: 134, top: 236 };
export function CrankScene() {
  const { c, enter } = useStage();
  const R = 58, hub = [0, -168] as const;
  const arm = useArm(R, hub[1] - 34, "right", 0.12);
  // Seen from the side the crank sweeps in and out: four turns, ending at arm's length.
  const angle = () => { "worklet"; return flow(enter.value, 500, 4200) * 4 * Math.PI * 2; };
  return (
    <>
      <Contact from={-56} to={56} />
      <LooseBeans />
      <Still box={[-64, -172, 128, 173]}>
        <Path d="M-40 -104Q-44 -146 -50 -146H50Q44 -146 40 -104z" fill={c.metalMid} /><Path d="M20 -104Q24 -146 30 -146H50Q44 -146 40 -104z" fill={c.metal2} />
        {[[-26, -147, 14], [-10, -150, -30], [8, -149, 50], [25, -147, 4]].map(([x, y, t]) => <Bean key={x} x={x} y={y} turn={t} />)}
        <Path d="M-50 -146H50L48 -138H-48z" fill={c.metal2} />
        <Rect x={-4} y={-170} width={8} height={34} fill={c.metal2} />
        <Path d="M-48 -104H48V-8H-48z" fill={c.enamel} /><Path d="M30 -104H48V-8H30z" fill={c.enamelShade} />
        <Rect x={-54} y={-108} width={108} height={9} rx={2} fill={c.handle} /><Rect x={-54} y={-9} width={108} height={9} rx={2} fill={c.handle} />
        <Rect x={-36} y={-58} width={60} height={40} rx={2} fill={INSIDE} />
      </Still>
      <Reveal box={[-36, -50, 60, 32]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 700, 4200); }}><Rect x={-36} y={-34} width={60} height={16} fill={brew.grounds} /><Rect x={3} y={-34} width={21} height={16} fill={brew.coffee} /><Grounds x={-6} w={60} h={12} y={-33.8} /></Reveal>
      <Move box={[-4, hub[1] - 8, R + 10, 14]} pivot={[0, hub[1]]} pose={() => { "worklet"; const a = Math.cos(angle()); return { sx: Math.abs(a) < 0.08 ? 0.08 : a }; }}>
        <Path d={`M0 ${hub[1]}H${R}`} stroke={c.metal2} strokeWidth={8} strokeLinecap="round" />
      </Move>
      <Move box={around([R - 14, hub[1] - 66, 30, 80], arm.box)} pose={() => { "worklet"; const a = angle(); return { x: R * (Math.cos(a) - 1), y: 7 * Math.sin(a), o: seg(enter.value, 0, 300) }; }}>
        <Rect x={R - 9} y={hub[1] - 63} width={18} height={62} rx={7} fill={c.handle} />
        {arm.art}
      </Move>
      <Still box={[-10, hub[1] - 8, 20, 14]}><Circle cx={0} cy={hub[1] - 1} r={6} fill={c.handle} /></Still>
    </>
  );
}

/* ---------- ground coffee ---------- */
export const measureReach: Reach = { left: 138, right: 164, top: 176 };
const DISH: Tub = { foot: 34, mouth: 48, h: 40, wall: 5, floor: 5 };
export function MeasureScene() {
  const { c, enter } = useStage();
  const sx = 48, sy = -96, [gx, gy] = spoonGrip(sx, sy), arm = useArm(gx, gy, "right", 0.16);
  return (
    <>
      <Contact from={-122} to={-34} /><Contact from={16} to={84} />
      <Still box={[-132, -152, 108, 153]}>
        <Path d="M-126 0L-120 -124H-34L-28 0z" fill={c.enamel} /><Path d="M-52 -124H-34L-28 0H-50z" fill={c.enamelShade} />
        <Path d="M-120 -124L-116 -144H-38L-34 -124z" fill={c.enamelShade} />
        <Path d="M-112 -144Q-96 -152 -78 -149T-42 -144V-138H-112z" fill={brew.grounds} />
        <Rect x={-110} y={-82} width={54} height={50} rx={6} fill={brew.coffee} />
        <G transform="translate(-83 -57) rotate(-36)"><Path d="M-17 0C-17 -15 17 -15 17 0S-17 15 -17 0z" fill={brew.crema} /><Path d="M-14 2Q-5 -5 0 0T14 -2" stroke={brew.coffee} strokeWidth={3.4} fill="none" /></G>
      </Still>
      <Still box={[0, -44, 100, 45]}><G transform="translate(50 0)"><Path d="M-48 -40H48L34 0H-34z" fill={c.enamel} /><Path d="M32 -40H48L34 0H24z" fill={c.enamelShade} /><Path d={tubFill(DISH, 5, 40)} fill={INSIDE} /></G></Still>
      <Reveal box={[4, -50, 92, 45]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 700, 2400); }}>
        <G transform="translate(50 0)"><Path d={tubFill(DISH, 5, 28)} fill={brew.grounds} /><Path d="M11.600 -28H38.800L31.100 -5H9z" fill={brew.coffee} /><Grounds x={0} w={77.6} h={18} y={-27.8} /></G>
      </Reveal>
      <Grains x={36} y={-90} h={36} color={loose(c)} />
      <Move box={around([sx - 26, sy - 34, 130, 60], arm.box)} pivot={[gx, gy]} pose={() => {
        "worklet";
        const t = seg(enter.value, 0, 560);
        return { x: 40 * (1 - t), y: -8 * (1 - t), turn: -13 + (enter.value < 2500 ? 4 * sway(flow(enter.value, 560, 2500), 3) : 0) };
      }}>
        <Spoon c={c} x={sx} y={sy} load={brew.coffee} />{arm.art}
      </Move>
    </>
  );
}
