import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Modal, Platform, ScrollView, View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { Badge } from "@/brand/Badge";
import { Mark } from "@/brand/Mark";
import { announcement, type Reward, type WinCard } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { feel } from "@/lib/feel";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { takeReward, useNextReward } from "@/store/store";
import { corner, ease, motion, palettes, radius, size, space, spring, usePalette, type Palette } from "@/theme";
import { Button } from "./Button";
import { OnSurface } from "./Surface";
import { Tag } from "./Tag";
import { toast } from "./Toast";
import { Txt } from "./Txt";

type CardProps = { card: WinCard; xp: string | null } & Pick<Reward, "up" | "badges">;

let held = 0;
/** Keeps a card back for a moment, when the page has something to show first, such as a rim turning gold. Call it before the action that earns the reward. */
export const holdCard = (ms: number): void => { held = Date.now() + ms; };

/** Mounted once, in the root layout. Shows each reward from the store in turn: a toast for XP, a card for a level or a badge. */
export function Celebrations() {
  const next = useNextReward();
  const still = useStill();
  const [card, setCard] = useState<CardProps | null>(null);
  const seen = useRef<Reward | null>(null);
  useEffect(() => {
    if (!next || seen.current === next) return;
    seen.current = next;
    const a = announcement(next), won = a.card;
    if (won) {
      setTimeout(() => setCard({ card: won, xp: a.toast, up: next.up, badges: next.badges }), still ? 0 : Math.max(0, held - Date.now()));
    } else {
      if (a.toast) toast(a.toast, { icon: "spark", reward: true });
      takeReward();
    }
  }, [next, still]);
  return card && <Card {...card} onClose={() => { setCard(null); takeReward(); }} />;
}

const IOS = Platform.OS === "ios";
/** On iPhone the card floats this far from the edges, so its corners follow the phone's own. */
const FLOAT = IOS ? space.sm : 0;

function Card({ card, xp, up, badges, onClose }: CardProps & { onClose: () => void }) {
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const still = useStill();
  const window = useWindowDimensions();
  // It slides in over the button that earned it, so the second half of a double tap lands here.
  const guard = useDoubleTapGuard();
  // A level lights the house. A badge is its own picture; any others are listed below.
  const listed = up ? badges : badges.slice(1);
  const disc = window.height < SHORT ? 104 : 136;

  const open = useSharedValue(still ? 1 : 0), tall = useSharedValue(window.height), prize = useSharedValue(still ? 1 : 0);
  const shade = useAnimatedStyle(() => ({ opacity: open.value }));
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * tall.value }] }));
  const grow = useAnimatedStyle(() => ({ opacity: prize.value, transform: [{ scale: 0.85 + 0.15 * prize.value }] }));
  const placed = useRef(false);
  const arrive = (height: number) => {
    tall.value = height + FLOAT;
    if (placed.current || still) return;
    placed.current = true;
    open.value = withSpring(1, { ...spring.settle, duration: 380 });
  };
  // The prize comes a beat after its card, and that is the moment you feel.
  useEffect(() => {
    if (still) { feel.success(); return; }
    const id = setTimeout(() => { feel.success(); prize.value = withSpring(1, spring.settle); }, 160);
    return () => clearTimeout(id);
  }, [still, prize]);

  const leaving = useRef(false), gone = useRef(false);
  const finish = () => { if (!gone.current) { gone.current = true; onClose(); } };
  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (still) { finish(); return; }
    open.value = withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) }, () => { "worklet"; scheduleOnRN(finish); });
    // This window covers the whole app, so it goes even if the animation never reports back.
    setTimeout(finish, 400);
  };

  const shape = IOS ? corner(inset.bottom > 0 ? 44 : 26) : { borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet };
  return (
    <Over onBack={leave}>
      <View accessibilityViewIsModal onAccessibilityEscape={leave} style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, justifyContent: "flex-end", alignItems: "center", padding: FLOAT, paddingTop: inset.top + space.lg }}>
        <Animated.View style={[{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: p.scrim }, shade]} />
        <Animated.View
          onLayout={(e) => arrive(e.nativeEvent.layout.height)}
          style={[{ width: "100%", maxWidth: size.maxWidth, flexShrink: 1, backgroundColor: p.surface, overflow: "hidden", ...shape }, rise]}
        >
          <OnSurface value>
            <ScrollView style={{ flexGrow: 0 }} alwaysBounceVertical={false}>
              {up ? <Lit /> : (
                <Ledge p={p} wall={p.wall}>
                  <Animated.View style={[{ padding: space.hair, ...corner(disc / 2 + space.hair), backgroundColor: p.surface, transformOrigin: "bottom" }, grow]}>
                    <Badge id={badges[0].id} earned size={disc} />
                  </Animated.View>
                </Ledge>
              )}
              <View style={{ padding: space.xl, gap: space.sm }}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.sm }}>
                  <Txt type="strong" color="muted">{card.kicker}</Txt>
                  {xp && <Tag>{xp}</Tag>}
                </View>
                <Txt type="title">{card.title}</Txt>
                <Txt>{card.text}</Txt>
                {listed.map((b) => (
                  <View key={b.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.sm }}>
                    <Badge id={b.id} earned />
                    <View style={{ flex: 1 }}>
                      <Txt type="strong">{b.name}</Txt>
                      <Txt type="small" color="muted">{b.desc}</Txt>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
            <View style={{ paddingHorizontal: size.gutter, paddingTop: space.sm, paddingBottom: IOS ? space.lg : Math.max(inset.bottom, space.lg) }}>
              <Button label="Continue" onPress={guard(leave)} />
            </View>
          </OnSurface>
        </Animated.View>
      </View>
    </Over>
  );
}

/** A Modal cannot open over an iPhone sheet from here; a window overlay can. Android gets the Modal for its back button and focus. */
function Over({ children, onBack }: { children: ReactNode; onBack: () => void }) {
  return IOS
    ? <FullWindowOverlay unstable_accessibilityContainerViewIsModal>{children}</FullWindowOverlay>
    : <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onBack}>{children}</Modal>;
}

/** The picture leaves room for the words on a small phone. */
const SHORT = 640;

/** The prize stands on a walnut ledge, like everything else in the kitchen. */
function Ledge({ p, wall, children }: { p: Palette; wall: string; children: ReactNode }) {
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ paddingTop: space.xl, backgroundColor: wall, alignItems: "center", justifyContent: "flex-end", overflow: "hidden" }}>
      {children}
      <View style={{ alignSelf: "stretch", height: 12, backgroundColor: p.counter, borderBottomWidth: 4, borderBottomColor: p.counterEdge }} />
    </View>
  );
}

/** A new level: the moka house at night, and the light goes on. Night in both themes, because that is when a lit door means someone is home. */
function Lit() {
  const p = palettes.dark;
  const still = useStill();
  const id = useId().replace(/\W/g, "");
  const house = useWindowDimensions().height < SHORT ? 112 : 148, glow = house * 0.88;
  const on = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) { on.value = 1; return; }
    const at = setTimeout(() => { on.value = ease(1, motion.moment); }, 300);
    return () => clearTimeout(at);
  }, [still, on]);
  const light = useAnimatedStyle(() => ({ opacity: on.value }));
  return (
    <Ledge p={p} wall={p.tile}>
      <View>
        {/* Centred on the door. The house stands in front of it, so the light comes from inside. Gold alone turns green on brown, so it cools to flame. */}
        <Animated.View style={[{ position: "absolute", left: house * 0.449 - glow, top: house * 0.873 - glow }, light]}>
          <Svg width={glow * 2} height={glow * 2}>
            <Defs>
              <RadialGradient id={id} cx="50%" cy="50%" r="50%">
                {[[0, 0.6], [0.25, 0.4], [0.5, 0.2], [0.75, 0.06], [1, 0]].map(([at, much]) => <Stop key={at} offset={at} stopColor={at ? p.flame : p.door} stopOpacity={much} />)}
              </RadialGradient>
            </Defs>
            <Circle cx={glow} cy={glow} r={glow} fill={`url(#${id})`} />
          </Svg>
        </Animated.View>
        <Mark size={house} steam night />
      </View>
    </Ledge>
  );
}
