/** Everything that happens around the pot, the kettle and the pan. */
import { StyleSheet, View } from "react-native";
import { Circle, G, Path, Rect } from "react-native-svg";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { recipeById, type Recipe, type SceneOptions } from "@/core/index.ts";
import { brew, drinkOf, INSIDE, Rim, rimColor, slice, VesselBack } from "@/drinks/vessel";
import { fonts } from "@/theme";
import { around, BASE, BaseBack, Bubbles, Contact, Grains, GRATE, Hob, JUG, JugBack, Kettle, loose, PotBack, PotFront, PotLid, SOLID, Spoon, spoonGrip, Steam, streamPath, Tap, Thermometer, tubAt, tubFill, useArm, VALVE, waterLine, Whisk, Frother, type Tub } from "./parts";
import { flow, Group, mix, Move, Reveal, seg, Still, sway, useAlong, useStage, type Reach } from "./stage";

export type Part = { o: SceneOptions; recipe: Recipe; progress: SharedValue<number> | null };

/* ---------- kettle ---------- */
export const kettleReach: Reach = { left: 125, right: 125, top: 214 };
export function KettleScene() {
  const { c } = useStage();
  return (
    <>
      <Hob heat="high" />
      <Still box={[-68, -57 - 129, 172, 130]}><G transform={`translate(0 ${-GRATE})`}><Kettle c={c} /></G></Still>
      <Steam x={108} y={-57 - 88} n={3} k={0.95} />
    </>
  );
}

/* ---------- water into the base ---------- */
export const waterReach = (o: SceneOptions): Reach => (o.cold ? { left: 150, right: 122, top: 214 } : { left: 176, right: 104, top: 268 });
const K = 1.5; // the base is the subject here, so it is drawn half as big again
export function WaterScene({ o }: Part) {
  const { c, enter } = useStage();
  const level = () => { "worklet"; return flow(enter.value, 700, 2500); };
  const water = tubFill(BASE, BASE.floor, waterLine), top = -waterLine * K;
  return (
    <>
      <Contact from={-80} to={80} />
      {o.cold && <Still box={[-160, -206, 180, 207]}><Tap c={c} x={-112} h={200} over={112} /></Still>}
      <Still box={[-84, -122, 170, 123]}><G transform={`scale(${K})`}><BaseBack c={c} /></G></Still>
      <Reveal box={[-6, o.cold ? -156 : -152, 14, (o.cold ? 156 : 152) - BASE.floor * K]} from="top" amount={() => { "worklet"; return flow(enter.value, 420, 760); }}>
        <Path d={streamPath(o.cold ? 0 : -3, o.cold ? -156 : -152, -BASE.floor * K, 10)} fill={c.water} />
      </Reveal>
      <Reveal box={[-80, top, 160, waterLine * K]} from="bottom" amount={level}>
        <G transform={`scale(${K})`}><Path d={water} fill={c.water} /></G>
      </Reveal>
      {/* the line the water must stay under */}
      <Still box={[-62, -(VALVE - 5.5) * K - 2, 130, 4]}><Path d={`M-60 ${-(VALVE - 5.5) * K}H66`} stroke={c.handle} strokeWidth={3} strokeDasharray="7 5" /></Still>
      {o.cold ? null : <><Steam x={44} y={-126} n={2} k={0.8} /><PouringKettle /></>}
    </>
  );
}
function PouringKettle() {
  const { c, enter } = useStage();
  const k = 0.95, tilt = 28, arm = useArm(-89, -233, "left", -0.12);
  const pose = () => { "worklet"; const t = seg(enter.value, 0, 600); return { x: -30 * (1 - t), y: -6 * (1 - t), turn: -tilt * (1 - t) }; };
  return (
    <Move box={around([-180, -268, 190, 176], arm.box)} pivot={[-89, -233]} pose={pose}>
      <G transform={`translate(-120 -132) rotate(${tilt}) scale(${k})`}><Kettle c={c} /></G>
      {arm.art}
    </Move>
  );
}

/* ---------- basket ---------- */
export const basketReach: Reach = { left: 112, right: 138, top: 206 };
const BASKET: Tub = { foot: 21, mouth: 29, h: 27, wall: 2.5, floor: 2 };
export function BasketScene() {
  const { c, enter } = useStage();
  const sx = 22, sy = -158;
  const [gx, gy] = spoonGrip(sx, sy), arm = useArm(gx, gy, "right", 0.16);
  const cup = (d: string, fill: string) => <G transform={`scale(${K}) translate(0 -58)`}><Path d={d} fill={fill} /></G>;
  return (
    <>
      <Contact from={-80} to={80} />
      <Still box={[-84, -132, 170, 133]}>
        <G transform={`scale(${K})`}>
          <BaseBack c={c} /><Path d={tubFill(BASE, BASE.floor, waterLine)} fill={c.water} />
          <Path d="M-4 -60H4V-12H-4z" fill={c.metalMid} /><Path d="M-21 -58H21L4 -48H-4z" fill={c.metal2} />
          <Path d="M-29 -85H29L21 -57H-21z" fill={c.metal2} /><Path d="M-26 -84H26L19 -59H-19z" fill={INSIDE} />
          <Rect x={-36} y={-87} width={72} height={5} rx={2} fill={c.metalMid} />
        </G>
      </Still>
      <Reveal box={[-44, -85 * K, 88, 26.5 * K]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 700, 2400); }}>
        {<>{cup(tubFill(BASKET, BASKET.floor - 1, 27), brew.grounds)}{cup("M9 -27H26.500L18.500 -1H7z", brew.coffee)}</>}
      </Reveal>
      <Grains x={8} y={-156} h={26} color={loose(c)} />
      <Move box={around([sx - 26, sy - 34, 130, 60], arm.box)} pivot={[gx, gy]} pose={() => {
        "worklet";
        const t = seg(enter.value, 0, 560), tip = enter.value < 2500 ? sway(flow(enter.value, 560, 2500), 3) : 0;
        return { x: 46 * (1 - t), y: -8 * (1 - t), turn: -13 - 4 * tip };
      }}>
        <Spoon c={c} x={sx} y={sy} load={brew.coffee} />{arm.art}
      </Move>
    </>
  );
}

/* ---------- sugar and cremina: the same small cup ---------- */
const small = drinkOf(recipeById("italian"));
const SUGAR = brew.foam;
export const sugarReach: Reach = { left: 92, right: 78, top: 116 };
export function SugarScene() {
  const { c, enter } = useStage();
  const sx = -2, sy = -78;
  const gx = sx + 72 * 0.62, gy = sy - 20 * 0.62, arm = useArm(gx, gy, "right", 0.16, 0.62);
  const spoonBox = [sx - 16, sy - 24, 84, 40] as const;
  return (
    <>
      <Contact from={-28} to={22} /><Contact from={-82} to={-46} />
      <Still box={[-88, -62, 48, 63]}><SugarJar /></Still>
      <SmallCup />
      <Reveal box={[small.dx - 22, -20, 44, 16]} from="bottom" amount={() => { "worklet"; return flow(enter.value, 700, 2200); }}>
        <G transform={`translate(${small.dx} 0)`}><Path d={`${slice(small.inner, small.floor, 9)}M${-small.inner(9)} -8.900Q-8 -18 0 -18T${small.inner(9)} -8.900z`} fill={SUGAR} /></G>
      </Reveal>
      <Grains x={-7} y={-74} h={42} color={SUGAR} />
      <Move box={around(spoonBox, arm.box)} pivot={[gx, gy]} pose={() => {
        "worklet";
        const t = seg(enter.value, 0, 560);
        return { x: 40 * (1 - t), turn: -14 + (enter.value < 2300 ? 4 * sway(flow(enter.value, 560, 2300), 2) : 0) };
      }}>
        <Spoon c={c} x={sx} y={sy} load={SUGAR} k={0.62} />{arm.art}
      </Move>
    </>
  );
}
function SugarJar() {
  const { c } = useStage();
  return (
    <>
      <Path d="M-82 -50Q-82 -56 -76 -56H-52Q-46 -56 -46 -50V-3Q-46 0 -49 0H-79Q-82 0 -82 -3z" fill={c.glass} />
      <Path d="M-79 -30Q-70 -42 -60 -38T-49 -32V-3H-79z" fill={SUGAR} /><Path d="M-56 -37Q-52 -34 -49 -32V-3H-56z" fill={brew.foamShade} />
      <Rect x={-84} y={-60} width={40} height={6} rx={2} fill={c.metal2} />
    </>
  );
}
function SmallCup() {
  const { c } = useStage();
  return <Still box={[-40, -56, 72, 57]}><G transform={`translate(${small.dx} 0)`}><VesselBack d={small} c={c} /><Rim d={small} color={rimColor(c, "new")} /></G></Still>;
}
export const creminaReach: Reach = { left: 70, right: 70, top: 112 };
export function CreminaScene({ progress }: Part) {
  const { c, enter, clock, still } = useStage();
  const t = useAlong(progress, 1, 300, 2600);
  const x0 = small.dx, fill = (color: string) => <G transform={`translate(${x0} 0)`}><Path d={slice(small.inner, small.floor, 34)} fill={color} /></G>;
  const level = () => { "worklet"; return mix(0.42, 1, t.value); };
  const box = [x0 - 24, -34, 48, 34 - small.floor + 0.5] as const;
  const gx = 26, gy = -78, arm = useArm(gx, gy, "right", 0.14, 0.66);
  return (
    <>
      <Contact from={-28} to={22} />
      <SmallCup />
      <Reveal box={box} from="bottom" amount={level}>{fill(brew.coffee)}</Reveal>
      <Group pose={() => { "worklet"; return { o: Math.min(1, t.value * 1.1) }; }}><Reveal box={box} from="bottom" amount={level}>{fill(brew.whipped)}</Reveal></Group>
      <Bubbles at={[[x0 - 10, -15], [x0 + 2, -13], [x0 + 12, -16]]} color={brew.foam} r={1.6} rise={5} turns={8} />
      <Move box={around([-14, -100, 60, 100], arm.box)} pivot={[gx, gy]} pose={() => {
        "worklet";
        const a = seg(enter.value, 0, 500), stir = still ? 0 : 1;
        return { x: 30 * (1 - a) + stir * 2.6 * sway(clock.value, 22), y: -30 * (1 - a) + stir * 1.4 * sway(clock.value, 22, 0.25), turn: stir * 2 * sway(clock.value, 22, 0.1) };
      }}>
        <Path d={`M-6 -15L${gx + 4} ${gy - 8}`} stroke={c.metal2} strokeWidth={4} strokeLinecap="round" />
        <G transform="translate(-7 -13) rotate(25)"><Path d="M-5 -7C-5 -11 5 -11 5 -7S3 8 0 8S-5 -3 -5 -7z" fill={c.metal2} /></G>
        {arm.art}
      </Move>
    </>
  );
}

/* ---------- the pot on the fire ---------- */
export const heatReach: Reach = { left: 125, right: 125, top: 280 };
const POT = 0.88;
const pot = `translate(-4 ${-GRATE}) scale(${POT})`;
const potBox = [-90, -274, 190, 274 - GRATE + 1] as const;
export function HeatScene({ o }: Part) {
  const { c, enter } = useStage();
  return (
    <>
      <Hob heat={o.low ? "low" : "med"} lightAt={700} />
      <Move box={potBox} pose={() => { "worklet"; const t = seg(enter.value, 0, 520); return { y: -26 * (1 - t), o: Math.min(1, t * 3) }; }}>
        <G transform={pot}><PotBack c={c} /><PotFront c={c} /><PotLid c={c} open={34} /></G>
      </Move>
    </>
  );
}

export const brewReach: Reach = { left: 125, right: 212, top: 280 };
const BREW = 42; // how high the coffee climbs in the chamber, in pot units
export function BrewScene({ o, progress }: Part) {
  const { c, enter } = useStage();
  const t = useAlong(progress, 0.55, 500, 3200);
  const mug = drinkOf(recipeById("moka"));
  const level = () => { "worklet"; return 0.05 + 0.95 * t.value; };
  const at = (y: number) => -GRATE + y * POT, floor = at(-90), w = 44 * POT;
  const running = () => { "worklet"; return progress ? 1 : flow(enter.value, 350, 500); };
  return (
    <>
      <Hob heat={o.low ? "low" : "med"} />
      <Still box={potBox}><G transform={pot}><PotBack c={c} cut /></G></Still>
      {/* The stream runs down behind the coffee and pales near the end: that is the moment to take the pot off. */}
      <Move box={[-22, at(-142), 20, at(-90) - at(-142)]} pose={() => { "worklet"; return { o: running() }; }}>
        <G transform={pot}><Path d={STREAM} fill={brew.coffee} /></G>
      </Move>
      <Move box={[-22, at(-142), 20, at(-90) - at(-142)]} pose={() => { "worklet"; return { o: flow(t.value, 0.82, 1) }; }}>
        <G transform={pot}><Path d={STREAM} fill={brew.whipped} /></G>
      </Move>
      <Reveal box={[-4 - w, floor - BREW * POT, 2 * w, BREW * POT]} from="bottom" amount={level}>
        <G transform={`${pot} translate(0 -90)`}><Path d={`M-28.500 0H28.500L${28.5 + BREW * 0.242} ${-BREW}H${-28.5 - BREW * 0.242}z`} fill={brew.coffee} /></G>
      </Reveal>
      <Move box={[-4 - w, floor - 2, 2 * w, 5]} pivot={[-4, floor]} pose={() => { "worklet"; const l = level(); return { y: -l * BREW * POT, sx: (28.5 + l * BREW * 0.242) / 44 }; }}>
        <Rect x={-4 - 44 * POT} y={floor - 1} width={88 * POT} height={3.4} fill={brew.crema} />
      </Move>
      <Still box={potBox}><G transform={pot}><PotFront c={c} cut /><PotLid c={c} open={34} /></G></Still>
      <Steam x={-70} y={-222} n={2} o={() => { "worklet"; return flow(t.value, 0.02, 0.2); }} />
      <Contact from={142} to={190} />
      <Still box={[134, -60, 78, 61]}><G transform="translate(166 0) scale(1.1)"><VesselBack d={mug} c={c} solid /><Rim d={mug} color={rimColor(c, "new")} /></G></Still>
    </>
  );
}
const STREAM = "M-3 -138C-17 -143 -16 -120 -16 -92h6C-10 -121 -11 -133 -3 -132z";

/* ---------- cool the base ---------- */
export const coolReach: Reach = { left: 172, right: 122, top: 222 };
const BASIN: Tub = { foot: 98, mouth: 116, h: 66, wall: 9, floor: 9 };
export function CoolScene() {
  const { c, enter } = useStage();
  const tub = <Path d={tubFill(BASIN, BASIN.floor, 52)} fill={c.water} />;
  const box = [-112, -52, 224, 52 - BASIN.floor + 0.5] as const;
  const level = () => { "worklet"; return 0.25 + 0.75 * flow(enter.value, 500, 2300); };
  return (
    <>
      <Contact from={-100} to={100} />
      <Still box={[-185, -196, 130, 197]}><Tap c={c} x={-146} h={190} over={76} /></Still>
      <Still box={[-122, -70, 244, 71]}>
        <Path d="M-116 -66H116L98 0H-98z" fill={c.enamel} /><Path d="M92 -66H116L98 0H78z" fill={c.enamelShade} />
        <Path d={tubFill(BASIN, BASIN.floor, 66)} fill={INSIDE} />
      </Still>
      <Reveal box={[-77, -146, 14, 146 - BASIN.floor]} from="top" amount={() => { "worklet"; return flow(enter.value, 250, 520); }}>
        <Path d={streamPath(-70, -146, -BASIN.floor, 10)} fill={c.water} />
      </Reveal>
      <Reveal box={box} from="bottom" amount={level}>{tub}</Reveal>
      <Move box={[-60, -214, 184, 206]} pose={() => { "worklet"; const t = seg(enter.value, 0, 520); return { y: -34 * (1 - t) }; }}>
        <G transform="translate(28 -9) scale(.94)"><PotBack c={c} /><PotFront c={c} /><PotLid c={c} /></G>
      </Move>
      <View style={[StyleSheet.absoluteFill, { opacity: 0.42 }]}><Reveal box={box} from="bottom" amount={level}>{tub}</Reveal></View>
      <Still box={[-122, -70, 244, 7]}><Rect x={-119} y={-69} width={238} height={6} rx={3} fill={c.enamelShade} /></Still>
      <Bubbles at={[[-84, -48], [-56, -47], [-68, -44], [-94, -46]]} color={c.enamel} r={3.4} rise={8} turns={9} />
    </>
  );
}

/* ---------- brew again ---------- */
/** The number stands right of the loop, about 27 wide for each figure and the sign. */
export const againReach = (n = 1): Reach => ({ left: 144, right: 96 + 27 * (String(n).length + 1) + 12, top: 236 });
export function AgainScene({ o }: Part) {
  const { c, s, frame, enter } = useStage();
  const spin = () => { "worklet"; return { turn: -330 * (1 - seg(enter.value, 200, 1500)) }; };
  const count = useAnimatedStyle(() => ({ opacity: seg(enter.value, 900, 1300) }));
  return (
    <>
      <Contact from={-60} to={18} />
      <Move box={[-132, -224, 224, 224]} pivot={[-20, -112]} pose={spin}><Path d={LOOP} fill="none" stroke={c.enamel} strokeWidth={13} strokeLinecap="butt" /><Path d={HEADS} fill={c.enamel} /></Move>
      <Still box={[-92, -160, 160, 161]}><G transform="translate(-22 0) scale(.72)"><PotBack c={c} /><PotFront c={c} /><PotLid c={c} /></G></Still>
      <Animated.Text allowFontScaling={false} style={[{ position: "absolute", left: (96 - frame.x) * s, top: (-150 - frame.y) * s, fontFamily: fonts.display, fontSize: 52 * s, lineHeight: 72 * s, color: c.ink }, count]}>{`×${o.n ?? 1}`}</Animated.Text>
    </>
  );
}
const LOOP = arc(-150, 8) + arc(30, 188), HEADS = head(8) + head(188);
function onLoop(deg: number, r: number) { const a = (deg * Math.PI) / 180; return `${-20 + Math.cos(a) * r} ${-112 + Math.sin(a) * r}`; }
function arc(a: number, b: number) { return `M${onLoop(a, 100)}A100 100 0 0 1 ${onLoop(b, 100)}`; }
function head(deg: number) { return `M${onLoop(deg, 84)}L${onLoop(deg + 15, 100)}L${onLoop(deg, 116)}z`; }

/* ---------- milk ---------- */
export const milkReach: Reach = { left: 122, right: 150, top: 232 };
const PAN: Tub = { foot: 70, mouth: 74, h: 66, wall: 6, floor: 6 };
export function MilkScene({ recipe }: Part) {
  const { c, enter } = useStage();
  const boil = recipe.milkMode === "boil", y0 = -GRATE;
  return (
    <>
      <Hob heat={boil ? "high" : "med"} />
      <Still box={[-80, y0 - 74, 232, 75]}>
        <G transform={`translate(0 ${y0})`}>
          <Path d="M70 -50H146" stroke={c.handle} strokeWidth={12} strokeLinecap="round" />
          <Path d="M-74 -66H74L70 0H-70z" fill={c.metal} /><Path d="M52 -66H74L70 0H50z" fill={c.metal2} />
          <Path d={tubFill(PAN, PAN.floor, 66)} fill={INSIDE} /><Path d={tubFill(PAN, PAN.floor, 46)} fill={brew.milk} />
        </G>
      </Still>
      <Thermometer x={-22} y={y0 - 22} lean={20} mark={0.66} warm={() => { "worklet"; return mix(0.15, boil ? 0.98 : 0.68, seg(enter.value, 300, 3600)); }} />
      <Still box={[-78, y0 - 48, 156, 4]}><Path d={`M${-tubAt(PAN, 46)} ${y0 - 45.5}H${tubAt(PAN, 46)}`} stroke={brew.foam} strokeWidth={3} /></Still>
      <Bubbles at={boil ? [[-58, y0 - 40], [-42, y0 - 26], [-4, y0 - 38], [14, y0 - 24], [34, y0 - 38], [56, y0 - 34], [44, y0 - 18]] : [[-60, y0 - 38], [-52, y0 - 28], [-60, y0 - 18], [60, y0 - 38], [52, y0 - 30], [60, y0 - 18]]} color={brew.foamShade} r={boil ? 6 : 4.4} rise={14} turns={boil ? 9 : 5} />
      <Steam x={46} y={y0 - 78} n={2} k={1.1} />
    </>
  );
}

/* ---------- froth and whip: the same jug and frother ---------- */
export const frothReach: Reach = { left: 98, right: 104, top: 216 };
export function FrothScene({ o, progress }: Part) {
  const { c } = useStage();
  const t = useAlong(progress, 1, 400, 2600), milk = 52, top = o.thick ? 104 : 72;
  const tilt = o.thick ? -48 : -34;
  return (
    <>
      <Contact from={-52} to={56} />
      <Still box={[-64, -130, 144, 131]}><JugBack c={c} /><Path d={tubFill(JUG, JUG.floor, milk)} fill={brew.milk} /></Still>
      <Reveal box={[-46, -top, 92, top - milk + 0.5]} from="bottom" amount={() => { "worklet"; return Math.max(0.08, t.value); }}>
        <Path d={tubFill(JUG, milk, top)} fill={brew.foam} />
        {FOAM.map(([x, y, r]) => y < top - 3 && <Circle key={`${x} ${y}`} cx={x} cy={-y} r={r} fill={brew.foamShade} />)}
      </Reveal>
      <Marks from={milk} to={top} />
      <Mixer y={tilt} />
    </>
  );
}
const FOAM = [[-32, 58, 2.4], [-14, 57, 1.8], [12, 59, 2.2], [30, 57, 1.8], [-22, 66, 2], [24, 67, 2.4], [2, 66, 1.6], [-33, 75, 2], [-12, 76, 2.6], [16, 77, 2], [34, 78, 1.8], [-24, 86, 2.4], [4, 88, 2], [27, 89, 2.6], [-8, 97, 1.8], [18, 98, 2], [-29, 97, 1.8]] as const;
/** Two dark notches on the jug: where the milk starts and how far the foam should come. */
function Marks({ from, to }: { from: number; to: number }) {
  return <Still box={[-52, -to - 3, 18, to - from + 6]}><Path d={`M-42 ${-from}h12M-38 ${-to}h12`} stroke={SOLID} strokeWidth={3.4} /></Still>;
}
function Mixer({ y }: { y: number }) {
  const { c, enter, clock, still } = useStage();
  const gx = 4, gy = y - 122, arm = useArm(gx, gy, "right", 0.1);
  return (
    <Group pose={() => {
      "worklet";
      const a = seg(enter.value, 0, 480);
      return { y: -50 * (1 - a) + (still ? 0 : 2 * sway(clock.value, 5)), x: still ? 0 : 1.5 * sway(clock.value, 4, 0.2) };
    }}>
      <Whisk x={gx} y={y} on />
      <Still box={around([gx - 12, y - 154, 24, 154], arm.box)}><Frother c={c} x={gx} y={y} />{arm.art}</Still>
    </Group>
  );
}
/** Thick enough to hold soft peaks. */
const PEAKS = `${tubFill(JUG, JUG.floor, 86)}M-37 -85.500V-90Q-28 -98 -18 -93T4 -94T22 -92T36.500 -89V-85.500z`;
export function WhipScene({ progress }: Part) {
  const { c } = useStage();
  const t = useAlong(progress, 1, 400, 2800), top = 96, box = [-46, -top, 92, top - JUG.floor + 0.5] as const;
  const level = () => { "worklet"; return mix(0.3, 1, t.value); };
  return (
    <>
      <Contact from={-52} to={56} />
      <Still box={[-64, -130, 144, 131]}><JugBack c={c} /></Still>
      <Reveal box={box} from="bottom" amount={level}><Path d={PEAKS} fill={brew.coffee} /></Reveal>
      <Group pose={() => { "worklet"; return { o: t.value }; }}><Reveal box={box} from="bottom" amount={level}>
        <Path d={PEAKS} fill={brew.whipped} />
        <Path d="M-34 -74Q-18 -82 0 -72T34 -76M-36 -54Q-18 -62 2 -52T36 -56M-38 -32Q-18 -40 0 -30T38 -34" stroke={brew.crema} strokeWidth={2.6} fill="none" />
      </Reveal></Group>
      <Mixer y={-40} />
    </>
  );
}
