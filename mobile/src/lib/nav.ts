import { router, type Href } from "expo-router";

let last = 0;

/**
 * One move between screens at a time. The second half of a double tap would open a second copy of a page,
 * go back twice, or press whatever the new screen has in the same place.
 */
export function moveOnce(go: () => void): void {
  const now = Date.now();
  if (now - last < 450) return;
  last = now;
  go();
}

export const openPage = (href: Href): void => moveOnce(() => router.push(href));

/** Back one screen, or to `home` when a link opened this screen with nothing underneath. */
export const goBack = (home: Href = "/"): void => moveOnce(() => { if (router.canGoBack()) router.back(); else router.replace(home); });
