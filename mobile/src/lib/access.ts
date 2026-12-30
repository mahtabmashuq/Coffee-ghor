import { useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

/** The phone's own settings for seeing and moving. They can change while the app is open. */
export type Access = {
  /** Bold Text. iPhone only: Android thickens our fonts by itself. */
  bold: boolean;
  /** Increase Contrast, or High contrast text on Android. */
  contrast: boolean;
  /** Reduce Transparency: anything see-through must be solid. iPhone only. */
  solid: boolean;
  /** Reduce Motion. Null until the phone has answered. Read it with useStill(). */
  still: boolean | null;
};

let now: Access = { bold: false, contrast: false, solid: false, still: null };
const listeners = new Set<() => void>();
const put = (key: keyof Access, on: boolean): void => {
  if (now[key] === on) return;
  now = { ...now, [key]: on };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

type Setting = Parameters<typeof AccessibilityInfo.addEventListener>[0];
/** Listens before it asks, so a change in between is not lost. An answer that never comes leaves the default. */
function follow(key: keyof Access, event: Setting, ask: () => Promise<boolean>): void {
  let heard = false;
  AccessibilityInfo.addEventListener(event, (on: unknown) => { heard = true; put(key, !!on); });
  ask().then((on) => { if (!heard) put(key, on); }).catch(() => {});
}

follow("still", "reduceMotionChanged", () => AccessibilityInfo.isReduceMotionEnabled());
if (Platform.OS === "ios") {
  follow("bold", "boldTextChanged", () => AccessibilityInfo.isBoldTextEnabled());
  follow("contrast", "darkerSystemColorsChanged", () => AccessibilityInfo.isDarkerSystemColorsEnabled());
  follow("solid", "reduceTransparencyChanged", () => AccessibilityInfo.isReduceTransparencyEnabled());
} else if (Platform.OS === "android") {
  follow("contrast", "highTextContrastChanged", () => AccessibilityInfo.isHighTextContrastEnabled());
} else if (typeof window !== "undefined" && window.matchMedia) {
  const more = window.matchMedia("(prefers-contrast: more)");
  put("contrast", more.matches);
  more.addEventListener("change", (e) => put("contrast", e.matches));
}

export const useAccess = (): Access => useSyncExternalStore(subscribe, () => now, () => now);

/** Reduce Motion, live. Reanimated only knows what it was at launch, which is right for the first frame. */
export function useStill(): boolean {
  const atLaunch = useReducedMotion();
  return useAccess().still ?? atLaunch;
}
