import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { StyleSheet, useColorScheme, useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useAccess, useStill } from "@/lib/access";
import { motion, out } from "@/theme";
import { HeroArt } from "./Art";
import { AUTO, type LookSetting } from "./looks";
import { getLookSetting, lookOf, setLook } from "./state";

/** Up, and long enough to be seen as a picture and not as a blink. */
const IN = 260, HOLD = 160;

let next: LookSetting | null = null;
const listeners = new Set<() => void>();
const put = (to: LookSetting | null) => { next = to; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Changes the look with a dissolve: the new look's own picture comes up over everything, the app changes behind it, and it clears. For the picker. */
export function changeLook(to: LookSetting): void {
  if (to === (next ?? getLookSetting())) return;
  if (listeners.size) put(to); else setLook(to);
}

/** Mounted once, in the root layout, over the screens and under the toast. */
export function LookWash() {
  const to = useSyncExternalStore(subscribe, () => next, () => null);
  return to && <Wash key={to} to={to} />;
}

function Wash({ to }: { to: LookSetting }) {
  const still = useStill(), phone = useColorScheme() === "dark" ? "dark" : "light";
  // The phone's own scheme cannot be asked for while a look overrides it. Then the change is known only once it has been made.
  const known = to !== "auto" ? to : getLookSetting() === "auto" ? AUTO[phone] : null;
  const contrast = useAccess().contrast, { width, height } = useWindowDimensions();
  const over = () => { if (next === to) put(null); };
  const [id] = useState(known), look = lookOf(id ?? AUTO[phone]);
  const at = useSharedValue(0), swapped = useRef(false);
  useEffect(() => {
    const swap = () => {
      if (swapped.current) return;
      swapped.current = true;
      setLook(to);
      // Two frames for the new look to be drawn before it is shown.
      requestAnimationFrame(() => requestAnimationFrame(() => { at.value = still ? 0 : withDelay(HOLD, withTiming(0, { duration: motion.dissolve, easing: out }, () => { "worklet"; scheduleOnRN(over); })); }));
      setTimeout(over, HOLD + motion.dissolve + 300);
    };
    if (still) { swap(); return; }
    at.value = withTiming(1, { duration: IN, easing: out }, () => { "worklet"; scheduleOnRN(swap); });
    // Never leaves a colour over the app.
    const id = setTimeout(swap, IN + 220);
    return () => clearTimeout(id);
  }, [to, still, at]);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  return <Animated.View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { zIndex: 9, backgroundColor: (contrast ? look.strong : look.palette).bg }, show]}>{!still && <HeroArt name="home-cappuccino" look={look.id} height={height} width={width} foot={0} />}</Animated.View>;
}
