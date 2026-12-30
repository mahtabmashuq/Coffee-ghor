import { useEffect, useRef, useState } from "react";
import { Modal, Platform, ScrollView, View } from "react-native";
import Animated, { Easing, FadeIn, FadeInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { Badge } from "@/brand/Badge";
import { announcement, type Reward, type WinCard } from "@/core/index.ts";
import { feel } from "@/lib/feel";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { takeReward, useNextReward } from "@/store/store";
import { motion, radius, size, space, usePalette } from "@/theme";
import { Button } from "./Button";
import { Icon, iconName } from "./Icon";
import { OnSurface } from "./Surface";
import { Tag } from "./Tag";
import { toast } from "./Toast";
import { Txt } from "./Txt";

type CardProps = { card: WinCard; xp: string | null } & Pick<Reward, "up" | "badges">;

/** Mounted once, in the root layout. Shows each reward from the store in turn: a toast for XP, a card for a level or a badge. */
export function Celebrations() {
  const next = useNextReward();
  const [card, setCard] = useState<CardProps | null>(null);
  const seen = useRef<Reward | null>(null);
  useEffect(() => {
    if (!next || seen.current === next) return;
    seen.current = next;
    const a = announcement(next);
    if (a.card) {
      feel.success();
      setCard({ card: a.card, xp: a.toast, up: next.up, badges: next.badges });
    } else {
      if (a.toast) toast(a.toast, { icon: "spark", reward: true });
      takeReward();
    }
  }, [next]);
  if (!card) return null;
  const close = () => { setCard(null); takeReward(); };
  const body = <Card {...card} onClose={close} />;
  // A Modal cannot open over an iPhone sheet from here; a window overlay can. Android gets the Modal for its back button and focus.
  return Platform.OS === "ios"
    ? <FullWindowOverlay unstable_accessibilityContainerViewIsModal>{body}</FullWindowOverlay>
    : <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={close}>{body}</Modal>;
}

function Card({ card, xp, up, badges, onClose }: CardProps & { onClose: () => void }) {
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const reduced = useReducedMotion();
  // It slides in over the button that earned it, so the second half of a double tap lands here.
  const guard = useDoubleTapGuard();
  // A level is XP, so it gets the marigold. A badge is its own picture; any others are listed below.
  const listed = up ? badges : badges.slice(1);
  const arrive = FadeInDown.duration(motion.arrive).easing(Easing.bezier(0.22, 1, 0.36, 1));
  return (
    <View accessibilityViewIsModal style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, justifyContent: "flex-end", alignItems: "center", paddingTop: inset.top + space.lg }}>
      <Animated.View entering={reduced ? undefined : FadeIn.duration(motion.change)} style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: "rgba(11, 18, 32, 0.6)" }} />
      <Animated.View
        entering={reduced ? undefined : arrive}
        style={{ width: "100%", maxWidth: size.maxWidth, flexShrink: 1, backgroundColor: p.surface, borderTopLeftRadius: radius.plate, borderTopRightRadius: radius.plate, overflow: "hidden" }}
      >
        <OnSurface value>
          <ScrollView style={{ flexGrow: 0 }}>
            <View aria-hidden style={{ backgroundColor: up ? p.reward : p.bg, alignItems: "center", paddingVertical: space.xxl }}>
              {up ? <Icon name={iconName(card.icon)} fixed size={112} color="onReward" /> : <Badge id={badges[0].id} earned size={136} />}
            </View>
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
          <View style={{ paddingHorizontal: size.gutter, paddingTop: space.sm, paddingBottom: Math.max(inset.bottom, space.lg) }}>
            <Button label="Continue" onPress={guard(onClose)} />
          </View>
        </OnSurface>
      </Animated.View>
    </View>
  );
}
