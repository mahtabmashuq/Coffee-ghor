import { useEffect, useRef, useState, type ReactNode } from "react";
import { Modal, Platform, ScrollView, View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { scheduleOnRN } from "react-native-worklets";

import { BadgeArt } from "@/features/learn/BadgeArt";
import { announcement, type Reward, type WinCard } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { feel } from "@/lib/feel";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { takeReward, useNextReward } from "@/store/store";
import { HeroArt } from "@/look/Art";
import { Glow } from "@/look/Backdrop";
import { Grain } from "@/look/Grain";
import { corner, radius, size, space, spring, usePalette } from "@/theme";
import { Button } from "./Button";
import { Display } from "./Display";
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
  // A level is the house with its light on. A badge is its own picture; any others are listed below.
  const listed = up ? badges : badges.slice(1);
  const short = window.height < SHORT, disc = short ? 104 : 136, picture = short ? 200 : 300;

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
          style={[{ width: "100%", maxWidth: size.maxWidth, flexShrink: 1, backgroundColor: p.bg, overflow: "hidden", ...shape }, rise]}
        >
            <Grain />
            <ScrollView style={{ flexGrow: 0 }} alwaysBounceVertical={false}>
              {up ? <HeroArt name="level" height={picture} foot={96} /> : (
                <Glow height={disc * 2} style={{ alignItems: "center", justifyContent: "center" }}>
                  <Animated.View style={[{ padding: space.xs, ...corner(disc / 2 + space.xs), backgroundColor: p.onArt }, grow]}>
                    <BadgeArt id={badges[0].id} earned size={disc} />
                  </Animated.View>
                </Glow>
              )}
              <View style={{ paddingHorizontal: size.gutter, paddingBottom: space.lg, gap: space.xs }}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.sm }}>
                  <Txt type="strong" color="muted">{card.kicker}</Txt>
                  {xp && <Tag>{xp}</Tag>}
                </View>
                <Display max={46}>{card.title}</Display>
                <Txt color="muted">{card.text}</Txt>
                {listed.map((b) => (
                  <View key={b.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.sm }}>
                    <BadgeArt id={b.id} earned size={56} />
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
