import { useEffect, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Animated, { Easing, FadeOut, SlideInUp, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { motion, radius, size, space, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

export type ToastOptions = {
  icon?: IconName;
  /** Gold. For XP only. */
  reward?: boolean;
};
type Shown = ToastOptions & { id: number; text: string };

let shown: Shown | null = null;
let count = 0;
const listeners = new Set<() => void>();
const put = (next: Shown | null) => { shown = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** A short note at the top of the screen, over anything. A new one replaces the last. */
export function toast(text: string, opts: ToastOptions = {}): void {
  put({ ...opts, text, id: ++count });
  AccessibilityInfo.announceForAccessibility(text);
}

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
    const id = setTimeout(() => { if (shown?.id === t.id) put(null); }, Math.max(2400, t.text.length * 80));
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
  const reduced = useReducedMotion();
  return (
    // Already announced, so VoiceOver has nothing to find here.
    <View pointerEvents="none" accessibilityElementsHidden style={{ position: "absolute", top: inset.top + space.sm, left: size.gutter, right: size.gutter, alignItems: "center", zIndex: 10 }}>
      {t && (
        <Animated.View
          key={t.id}
          entering={reduced ? undefined : SlideInUp.duration(motion.arrive).easing(Easing.bezier(0.22, 1, 0.36, 1))}
          exiting={reduced ? undefined : FadeOut.duration(motion.change)}
          style={{ maxWidth: size.maxWidth, minHeight: size.touch, flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.control, backgroundColor: t.reward ? p.reward : p.ink }}
        >
          {t.icon && <Icon name={t.icon} size={20} color={t.reward ? "onReward" : "bg"} />}
          <Txt type="strong" color={t.reward ? "onReward" : "bg"} tabular style={{ flexShrink: 1 }}>{t.text}</Txt>
        </Animated.View>
      )}
    </View>
  );
}
