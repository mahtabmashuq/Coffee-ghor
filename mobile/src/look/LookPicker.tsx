import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { corner, fit, fonts, motion, radius, space, tracking, usePalette } from "@/theme";
import { Icon } from "@/ui/Icon";
import { Press } from "@/ui/Press";
import { useTextScale } from "@/ui/textScale";
import { Txt } from "@/ui/Txt";
import { HeroArt } from "./Art";
import { AUTO, LOOK_IDS, looks, type LookId, type LookSetting } from "./looks";
import { useLookSetting } from "./state";
import { changeLook } from "./Wash";

const EDGE = 3, GAP = 4;
const auto = `${looks[AUTO.light].name} while your phone is light, ${looks[AUTO.dark].name} while it is dark`;

/** Which look the app wears: a small Home in each, made of the same pictures and colours as the real one, then Automatic. The whole app dissolves into the choice. */
export function LookPicker({ onChange }: { /** Also told, for a screen that wants to go on. */ onChange?: (to: LookSetting) => void }) {
  const [setting] = useLookSetting();
  const [width, setWidth] = useState(0);
  const large = useTextScale() >= 1.4;
  // Two fit side by side. More of them slide, with the next one showing at the edge. Large text gets one under the other.
  const slides = LOOK_IDS.length > 2 && !large;
  const w = large ? width : slides ? width * 0.44 : (width - space.md) / LOOK_IDS.length;
  // The tap shows at once; the look itself follows inside the dissolve.
  const [asked, setAsked] = useState(setting);
  useEffect(() => setAsked(setting), [setting]);
  const choose = (to: LookSetting) => { if (to === asked) return; setAsked(to); changeLook(to); onChange?.(to); };
  const cards = width > 0 && LOOK_IDS.map((id) => <Card key={id} id={id} w={w} wide={large} on={asked === id} onPress={() => choose(id)} />);
  const row = { flexDirection: large ? "column" : "row", gap: large ? space.xl : space.md } as const;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Look" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: space.xl }}>
      {slides ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row}>{cards}</ScrollView> : <View style={row}>{cards}</View>}
      <Press
        feedback={asked === "auto" ? "none" : "dim"} haptic={asked === "auto" ? "none" : "select"} onPress={() => choose("auto")}
        accessibilityRole="radio" aria-checked={asked === "auto"} accessibilityLabel={`Automatic. ${auto}`}
        style={{ flexDirection: "row", alignItems: "center", gap: space.lg }}
      >
        <Ring on={asked === "auto"} round={radius.photo + 6}><Halves side={72} /></Ring>
        <Words name="Automatic" note={auto} on={asked === "auto"} />
      </Press>
    </View>
  );
}

function Card({ id, w, wide, on, onPress }: { id: LookId; w: number; wide: boolean; on: boolean; onPress: () => void }) {
  const inner = Math.max(0, w - (EDGE + GAP) * 2);
  return (
    <Press
      feedback={on ? "none" : "give"} haptic={on ? "none" : "select"} onPress={onPress}
      accessibilityRole="radio" aria-checked={on} accessibilityLabel={`${looks[id].name}. ${looks[id].note}`} style={{ width: w, gap: space.md }}
    >
      <Ring on={on} round={radius.group}><Little id={id} w={inner} h={inner * (wide ? 1.4 : 1.62)} /></Ring>
      <Words name={looks[id].name} note={looks[id].note} on={on} inset={EDGE + GAP} />
    </Press>
  );
}

function Words({ name, note, on, inset = 0 }: { name: string; note: string; on: boolean; inset?: number }) {
  return (
    <View style={{ flexShrink: 1, flexGrow: 1, paddingHorizontal: inset }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
        <Txt type="section" heading={false} style={{ flexShrink: 1 }}>{name}</Txt>
        <View style={{ opacity: on ? 1 : 0 }}><Icon name="check" size={20} color="accent" /></View>
      </View>
      <Txt type="small" color="muted">{note}</Txt>
    </View>
  );
}

/** The chosen one has a ring around it, with air between. The room for it is always there. */
function Ring({ on, round, children }: { on: boolean; round: number; children: React.ReactNode }) {
  const p = usePalette(), still = useStill();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => { at.value = still ? +on : withTiming(+on, { duration: motion.change }); }, [on, still, at]);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  return (
    <View aria-hidden style={{ padding: EDGE + GAP }}>
      <Animated.View style={[StyleSheet.absoluteFill, corner(round + EDGE + GAP), { borderWidth: EDGE, borderColor: p.accent }, show]} />
      <View style={{ ...corner(round), overflow: "hidden" }}>
        {children}
        {/* Ember on Ember: without a line the preview would have no edge. */}
        <View style={[StyleSheet.absoluteFill, corner(round), { borderWidth: 1, borderColor: p.hair }]} />
      </View>
    </View>
  );
}

/** Home, small: the picture, the big name where this look puts it, and its button. */
function Little({ id, w, h }: { id: LookId; w: number; h: number }) {
  const look = looks[id], p = look.palette, above = look.words === "above";
  const art = w * 1.436, big = fit("Cappuccino", w * 0.88, { max: w * 0.17, lines: 1 }).size;
  const name = <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: big, lineHeight: big * 1.24, letterSpacing: big * tracking(48), color: above ? p.onArt : p.ink }}>Cappuccino</Text>;
  const button = (
    <View style={{ width: w * 0.36, height: w * 0.17, ...corner(w * 0.085), alignItems: "center", justifyContent: "center", backgroundColor: p.primary, backgroundImage: `linear-gradient(to bottom, ${p.primaryTop}, ${p.primaryLow})` }}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: w * 0.075, lineHeight: w * 0.1, color: p.onPrimary }}>Make it</Text>
    </View>
  );
  return (
    <View style={{ width: w, height: h, backgroundColor: p.bg, overflow: "hidden" }}>
      <HeroArt name="home-cappuccino" look={id} height={Math.min(h, art)} width={w} foot={0} />
      {above && <View style={{ position: "absolute", left: w * 0.06, right: 0, top: w * 0.12 }}>{name}</View>}
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: w * 0.06, paddingBottom: w * 0.07, paddingTop: w * 0.18, alignItems: "flex-end", gap: w * 0.02, backgroundImage: `linear-gradient(to top, ${p.bg} 40%, ${p.bg}00)` }}>
        {!above && <View style={{ alignSelf: "stretch" }}>{name}</View>}
        {button}
      </View>
    </View>
  );
}

/** One cup, half in each look. */
function Halves({ side }: { side: number }) {
  return (
    <View style={{ width: side, height: side, flexDirection: "row" }}>
      {(["light", "dark"] as const).map((s, i) => (
        <View key={s} style={{ width: side / 2, height: side, overflow: "hidden" }}>
          <HeroArt name="home-cappuccino" look={AUTO[s]} height={side} width={side} foot={0} focus={[0.5, 0.62]} style={{ marginLeft: i ? -side / 2 : 0 }} />
        </View>
      ))}
    </View>
  );
}
