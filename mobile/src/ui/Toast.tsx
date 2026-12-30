import { useEffect, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { useStill } from "@/lib/access";
import { corner, motion, out, radius, size, space, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

export type ToastOptions = {
  icon?: IconName;
  /** Painted like the main button. For XP only. */
  reward?: boolean;
  /** Stays until it is let go, and comes back after another one. Only for a timer that rings. */
  stay?: boolean;
};
type Shown = ToastOptions & { id: number; text: string };

let shown: Shown | null = null;
let staying: Shown | null = null;
let count = 0;
const listeners = new Set<() => void>();
const put = (next: Shown | null) => { shown = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** A short note under the header, over anything. A new one replaces the last. Returns how to let go of one that stays: it then goes as any other does. */
export function toast(text: string, opts: ToastOptions = {}): () => void {
  const mine: Shown = { ...opts, text, id: ++count };
  if (mine.stay) staying = mine;
  put(mine);
  AccessibilityInfo.announceForAccessibility(text);
  return () => {
    if (staying?.id !== mine.id) return;
    staying = null;
    if (shown?.id === mine.id) put({ ...mine, stay: false });
  };
}

/** Every bar at the top is this high, ours and the phone's, so the title stays readable. */
const BAR = 56;

/** Mounted once, in the root layout. */
export function ToastHost() {
  const t = useSyncExternalStore(subscribe, () => shown, () => null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!t) {
      // Leaves the overlay up while the toast fades.
      const id = setTimeout(() => setMounted(false), motion.change + 100);
      return () => clearTimeout(id);
    }
    setMounted(true);
    if (t.stay) return;
    const id = setTimeout(() => { if (shown?.id === t.id) put(staying); }, Math.max(2400, t.text.length * 80));
    return () => clearTimeout(id);
  }, [t]);
  if (!t && !mounted) return null;
  const body = <ToastBody t={t} />;
  // On iPhone a sheet covers the root view, so the toast needs its own window. It must not shut VoiceOver out of the screen behind.
  return Platform.OS === "ios" ? <FullWindowOverlay unstable_accessibilityContainerViewIsModal={false}>{body}</FullWindowOverlay> : body;
}

function ToastBody({ t }: { t: Shown | null }) {
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const still = useStill();
  return (
    // Already announced, so VoiceOver has nothing to find here.
    <View pointerEvents="none" accessibilityElementsHidden style={{ position: "absolute", top: inset.top + BAR + space.xs, left: size.gutter, right: size.gutter, alignItems: "center", zIndex: 10 }}>
      {t && (
        <Animated.View
          key={t.id}
          entering={still ? undefined : FadeInUp.duration(motion.change).easing(out)}
          exiting={still ? undefined : FadeOutUp.duration(200)}
          style={{ maxWidth: size.maxWidth, minHeight: size.touch, flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.xl, paddingVertical: space.md, ...corner(radius.touch), backgroundColor: t.reward ? p.accent : p.ink, boxShadow: `0 6px 20px ${p.lift}` }}
        >
          {t.icon && <Icon name={t.icon} size={20} color={t.reward ? "onReward" : "bg"} />}
          <Txt type="strong" color={t.reward ? "onReward" : "bg"} tabular style={{ flexShrink: 1 }}>{t.text}</Txt>
        </Animated.View>
      )}
    </View>
  );
}
