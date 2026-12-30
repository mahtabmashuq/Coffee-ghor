import { router, type Href } from "expo-router";
import { Platform } from "react-native";

/** On iPhone the cup on the shelf grows into its recipe. Set this to false for a plain push. */
export const CUP_ZOOM: boolean = Platform.OS === "ios";

let last = 0;

/**
 * One move between screens at a time. The second half of a double tap would open a second copy of a page,
 * go back twice, or press whatever the new screen has in the same place.
 * Saying yes counts as the move, so ask only when you are about to go: a <Link> asks in onPress.
 */
export function mayMove(): boolean {
  const now = Date.now();
  if (now - last < 450) return false;
  last = now;
  return true;
}

export function moveOnce(go: () => void): void { if (mayMove()) go(); }

export const openPage = (href: Href): void => moveOnce(() => router.push(href));

/** Back one screen, or to `home` when a link opened this screen with nothing underneath. */
export const goBack = (home: Href = "/"): void => moveOnce(() => { if (router.canGoBack()) router.back(); else router.replace(home); });
