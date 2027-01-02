import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useSyncExternalStore } from "react";

/** What the phone's own clock and signs stand on: a picture, which is always dark at its top, or the page. */
type Under = "art" | "page";

let under: Under = "page";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/**
 * For the page on screen: `art` while its picture is under the clock. Not for sheets. The page behind a sheet still shows at the top, so the clock stays as it was.
 *
 * An iPhone asks the screen of the outer stack for the color of its clock, and never looks at <StatusBar>. So the page says it here, and
 * app/_layout gives it to that stack as `statusBarStyle`. Android listens to <StatusBar>.
 */
export function Clock({ art }: { art: boolean }) {
  const focused = useIsFocused();
  useEffect(() => {
    const now: Under = art ? "art" : "page";
    if (!focused || now === under) return;
    under = now;
    listeners.forEach((l) => l());
  }, [focused, art]);
  return focused ? <StatusBar style={art ? "light" : "auto"} animated /> : null;
}

/** For app/_layout only. */
export const useUnderClock = (): Under => useSyncExternalStore(subscribe, () => under, () => under);
