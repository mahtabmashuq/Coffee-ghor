import { Image } from "expo-image";
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import type { DrinkId, PantryId, SceneId, SceneOptions } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { clear, motion, out, size, usePalette } from "@/theme";
import { On } from "@/ui/tone";
import { art, type ArtName } from "./art.gen";
import { Grain } from "./Grain";
import { looks, type LookId } from "./looks";
import { cover, heldArt, sceneName, shot, thingName } from "./pictures";
import { useLook } from "./state";

const FOOT_GRAIN = [0.3, 0.6, 0.9];
type Box = { w: number; h: number };
const fill = StyleSheet.absoluteFill;

export type HeroArtProps = {
  name: ArtName;
  height: number;
  /** Only when it does not fill the screen from side to side: then it need not measure itself first. */
  width?: number;
  /** Points at the foot that turn into the page colour. 0 for a hard edge. */
  foot?: number;
  /** Points at the top that are darkened a little, for the clock and the buttons. Off for pictures that are calm there already. */
  shade?: number;
  /** How much of `shade` stays as dark as its top, for words that run over the things in the picture. */
  hold?: number;
  /** The point to keep in view, 0 to 1. The look knows one for every picture, so this is rarely needed. */
  focus?: [x: number, y: number];
  /** Points on the screen to a point of the picture. Smaller than it would be, so that all of a thing is seen where there is little height. */
  scale?: number;
  /** How much of the picture's width, at both its sides, is only wall and table. The sides are made up from it when the picture is narrower than its box, and the more there is, the less it is stretched. */
  sides?: number;
  /** Where its left edge is, so that its things stand beside the words. What is free at the left is its own wall and table, mirrored: at most as wide as those are in the picture. */
  left?: number;
  /** Said by a screen reader. Leave it out when the words next to it say the same. */
  label?: string;
  /** Another look than the one on screen, for the picker. */
  look?: LookId;
  /** The picture can be drawn now. Keep it the same function. */
  onReady?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Words and buttons on the picture. */
  children?: ReactNode;
};

/** A picture edge to edge. When it changes, or the look does, the new one dissolves in over the old one. */
export const HeroArt = memo(function HeroArt(props: HeroArtProps) {
  return <Film {...props} id={props.name} />;
});

/** The frame every large picture shares: it measures itself, keeps the last picture until the next one is there, and fades its foot. */
function Film({ name, id, height, width: known, foot = 60, shade = 0, hold = 0, focus, scale, left, sides, label, look: other, onReady, style, children, over }: HeroArtProps & { id: string; over?: (name: ArtName, look: LookId, box: Box) => ReactNode }) {
  const p = usePalette();
  const now = useLook();
  const look = other ?? now.id;
  const under = looks[look].palette; // cream words are read even before the picture is there
  const page = other ? under.bg : p.bg;
  const window = useWindowDimensions();
  const [measured, setWidth] = useState(window.width), width = known ?? measured;
  const still = useStill();

  const key = `${look} ${id}`;
  const [layers, setLayers] = useState([{ key, name, look }]);
  if (layers[layers.length - 1].key !== key) setLayers([...layers.slice(-1), { key, name, look }]);
  const box = { w: width, h: height };
  return (
    <View
      onLayout={known === undefined ? (e) => setWidth(e.nativeEvent.layout.width) : undefined} style={[{ height, width: known, overflow: "hidden", backgroundColor: page, backgroundImage: `linear-gradient(to bottom, ${under.veil}, ${under.veil} 45%, ${gone(under.veil)})` }, style]}
      accessible={label ? true : undefined} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label}
    >
      {layers.map((l, i) => (
        <Layer key={l.key} first={i === 0} still={still} onIn={() => setLayers((all) => (all[all.length - 1].key === l.key && all.length > 1 ? all.slice(-1) : all))}>
          {(ready) => (<><Still shot={{ ...shot(l.look, l.name), ...(focus && { focus }), scale, left, sides }} box={box} onReady={() => { ready(); onReady?.(); }} />{over?.(l.name, l.look, box)}</>)}
        </Layer>
      ))}
      {shade > 0 && <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: shade, backgroundImage: `linear-gradient(to bottom, ${p.veil}, ${hold > 0 ? `${p.veil} ${Math.round((100 * hold) / shade)}%, ` : ""}${gone(p.veil)})` }} />}
      {foot > 0 && <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: foot + 1, backgroundImage: `linear-gradient(to top, ${page}, ${clear(page)})` }} />}
      {/* The page's grain comes up with its colour, or it would start on a line. */}
      {foot > 0 && !other && FOOT_GRAIN.map((opacity, i) => <Grain key={i} style={{ top: height - (foot * (3 - i)) / 6, height: foot / 6, opacity }} />)}
      {children}
    </View>
  );
}

/**
 * The same rgba() colour with nothing left of it. An iPhone mixes the colours of a gradient without weighing them by how clear they are, so a dark
 * veil that ends in clear cream is a cream haze on its way there. A gradient must fade to its own colour.
 */
const gone = (rgba: string): string => rgba.replace(/[\d.]+\)$/, "0)");

/** Comes in when its picture is decoded, so nothing flashes, or after a moment if that is never said. */
function Layer({ first, still, onIn, children }: { first: boolean; still: boolean; onIn: () => void; children: (ready: () => void) => ReactNode }) {
  const at = useSharedValue(first ? 1 : 0);
  const begun = useRef(first), done = useRef(onIn);
  done.current = onIn;
  const begin = useRef(() => {
    if (begun.current) return;
    begun.current = true;
    const ms = still ? 0 : motion.dissolve;
    at.value = ms ? withTiming(1, { duration: ms, easing: out }) : 1;
    setTimeout(() => done.current(), ms + 40);
  }).current;
  useEffect(() => { const id = setTimeout(begin, 400); return () => clearTimeout(id); }, [begin]);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  return <Animated.View pointerEvents="none" aria-hidden style={[fill, show]}>{children(begin)}</Animated.View>;
}

/** One picture, cropped. */
function Still({ shot: s, box, onReady }: { shot: ReturnType<typeof shot>; box: Box; onReady?: () => void }) {
  const { left, top, width, height } = cover(box.w, box.h, s);
  // Chosen once: another source for the same picture would decode it again.
  const [ready] = useState(() => ({ of: s.source, ref: heldArt(s.source) }));
  const kept = ready.of === s.source ? ready.ref : null;
  // iPhone draws a decoded picture at once and never says so.
  const at = useRef(onReady);
  useEffect(() => { at.current = onReady; });
  const now = kept !== null || s.source === null;
  useEffect(() => { if (now) at.current?.(); }, [now]);
  if (s.source === null) return null;
  const picture = <Image key="picture" source={kept ?? s.source} contentFit="fill" transition={0} onLoad={onReady} accessible={false} style={{ position: "absolute", left, top, width, height }} />;
  // Wider than the picture: its edges go on to both sides, mirrored so that nothing starts at the seam, and stretched so that only wall and table are in them.
  // One that was put to the right on purpose has only those at its left, so there it is mirrored as it is.
  const after = box.w - left - width, wide = left > 0, long = s.left !== undefined ? width : s.sides ? Math.max(width, left / s.sides) : width * Math.max(3, left / (width * 0.08));
  const side = { position: "absolute", top, width: long, height, transform: [{ scaleX: -1 }] } as const;
  return (
    <>
      {wide && <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: left + 1, overflow: "hidden" }}><Image source={s.source} contentFit="fill" transition={0} accessible={false} style={[side, { right: 0 }]} /></View>}
      {after > 0 && <View style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: after + 1, overflow: "hidden" }}><Image source={s.source} contentFit="fill" transition={0} accessible={false} style={[side, { left: 0 }]} /></View>}
      {picture}
    </>
  );
}

/** How high a picture stands on this screen: `points` on a phone 390 wide, less on a small one, more on a tablet, and never so much that nothing shows under it. */
export function useArtHeight(points: number): number {
  const { width, height } = useWindowDimensions();
  return Math.round(Math.min(points * Math.max(0.8, width / 390), height * (width > 500 ? 0.5 : 0.7)));
}

/** Words and buttons on a picture: cream, in the page's own column, held from the `top` or the `bottom` of the HeroArt they are in. */
export function ArtWords({ top, bottom, style, children }: { top?: number; bottom?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top, bottom, alignItems: "center" }}>
      <View pointerEvents="box-none" style={[{ width: "100%", maxWidth: size.maxWidth, paddingHorizontal: size.gutter }, style]}><On ground="art">{children}</On></View>
    </View>
  );
}

export type SceneArtProps = Omit<HeroArtProps, "name" | "focus" | "look"> & {
  scene: SceneId;
  options?: SceneOptions;
  drink: DrinkId;
  /** The step's running timer, 0 to 1, or null when none runs. The picture follows it on the UI thread. */
  progress?: SharedValue<number> | null;
};

/** The picture that teaches one step. While its timer runs, the coffee rises or the milk turns to foam. */
export const SceneArt = memo(function SceneArt({ scene, options, drink, progress = null, ...rest }: SceneArtProps) {
  const name = sceneName(scene, options, drink);
  return <Film {...rest} name={name} id={name} over={progress ? (n, look, box) => <Going name={n} look={look} box={box} progress={progress} /> : undefined} />;
});

/** What time does to a scene. */
function Going({ name, look, box, progress }: { name: ArtName; look: LookId; box: Box; progress: SharedValue<number> }) {
  const base = shot(look, name), own = art[look];
  const end = `${name}-end` as ArtName, last = own.pictures[end];
  const rises = name === "scene-brew" && own.levels.length > 0 && !!own.brew;
  // With the levels drawn one by one the end is only the last touch: the pot full, and the light on it.
  const from = rises ? 0.95 : 0;
  const show = useAnimatedStyle(() => { const t = Math.min(1, Math.max(0, (progress.value - from) / (1 - from))); return { opacity: t * t * (3 - 2 * t) }; });
  return (
    <>
      {rises && <Levels levels={own.levels} at={own.brew!} frame={cover(box.w, box.h, base)} progress={progress} />}
      {last !== undefined && <Animated.View style={[fill, show]}><Still shot={{ ...base, source: last }} box={box} /></Animated.View>}
    </>
  );
}

/** The coffee in the pot. Three of the levels are mounted: the one it has reached, the one it is turning into, and the next, already decoded. React is told only when a level is reached. */
function Levels({ levels, at, frame, progress }: { levels: number[]; at: { x: number; y: number; w: number; h: number }; frame: ReturnType<typeof cover>; progress: SharedValue<number> }) {
  const top = levels.length - 1;
  const [level, setLevel] = useState(() => Math.min(top, Math.max(0, Math.floor(progress.value * top))));
  useAnimatedReaction(() => Math.min(top, Math.max(0, Math.floor(progress.value * top))), (n, before) => { if (n !== before) scheduleOnRN(setLevel, n); }, [top]);
  const style = { position: "absolute", left: frame.left + at.x * frame.scale, top: frame.top + at.y * frame.scale, width: at.w * frame.scale, height: at.h * frame.scale } as const;
  return (
    <View style={style}>
      {[level, level + 1, level + 2].filter((n) => n <= top).map((n) => <Level key={n} n={n} source={levels[n]} top={top} progress={progress} />)}
    </View>
  );
}
function Level({ n, source, top, progress }: { n: number; source: number; top: number; progress: SharedValue<number> }) {
  // Forty steps between two levels are more than an eye sees, and fewer than a screen draws.
  const show = useAnimatedStyle(() => ({ opacity: Math.round(Math.min(1, Math.max(0, progress.value * top - n + 1)) * 40) / 40 }));
  return <Animated.View style={[fill, show]}><Image source={source} contentFit="fill" transition={0} accessible={false} style={fill} /></Animated.View>;
}

export type CupArtProps = {
  drink: DrinkId;
  /** Its own proportions: 120 by 160 cut out in Studio, 112 by 146 in an arch in Ember. */
  width?: number;
  /** For a drink that cannot be made now. */
  faded?: boolean;
  look?: LookId;
};
/** A drink for the shelf. Studio's stand on something, so put them on the shelf picture; Ember's bring their own light. */
export function CupArt({ drink, width, faded, look: other }: CupArtProps) {
  const now = useLook(), look = other ?? now.id;
  const p = usePalette();
  const s = shot(look, `cup-${drink}`), w = width ?? s.w, h = (w * s.h) / s.w;
  const arch = looks[look].shelf === "arch";
  return (
    <View aria-hidden pointerEvents="none" style={{ width: w, height: h, overflow: "hidden", opacity: faded ? 0.45 : 1, ...(arch && { ...archOf(w), backgroundColor: p.soft }) }}>
      {s.source !== null && <Image source={s.source} contentFit="fill" transition={0} accessible={false} style={fill} />}
    </View>
  );
}
/** A doorway: round above, nearly square below. The corners of the four are not the same, so iPhone draws them as plain circles, which is right for an arch. */
export const archOf = (width: number, foot = 6) => ({ borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2, borderBottomLeftRadius: foot, borderBottomRightRadius: foot });

export type ThingArtProps = { id: PantryId; size?: number; /** Not in the kitchen: pale. */ off?: boolean };
/** A small photograph of an ingredient or a tool. `null` while there is none: see hasThing(). */
export function ThingArt({ id, size: side = 56, off = false }: ThingArtProps) {
  const look = useLook().id, still = useStill();
  const { source } = shot(look, thingName(id));
  const at = useSharedValue(off ? 0.4 : 1);
  useEffect(() => { at.value = still ? (off ? 0.4 : 1) : withTiming(off ? 0.4 : 1, { duration: motion.change }); }, [off, still, at]);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  if (source === null) return null;
  return (
    <Animated.View aria-hidden pointerEvents="none" style={[{ width: side, height: side, borderRadius: side * 0.27, borderCurve: "continuous", overflow: "hidden" }, show]}>
      <Image source={source} contentFit="cover" transition={0} accessible={false} style={fill} />
    </Animated.View>
  );
}
export const hasThing = (look: LookId, id: PantryId): boolean => shot(look, thingName(id)).source !== null;
