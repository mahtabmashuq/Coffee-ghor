import { Platform, useWindowDimensions } from "react-native";

/** The browser preview has no phone text size setting. localStorage["coffee-ghor-text-scale"] = "2" stands in for it. */
export const previewScale = ((): number => {
  if (Platform.OS !== "web" || typeof window === "undefined") return 1;
  try { return Math.min(4, Math.max(0.5, Number(window.localStorage.getItem("coffee-ghor-text-scale")) || 1)); } catch { return 1; }
})();

/** How large the phone is set to draw reading text, 2 at most. Use it to pick a layout, never to size text. */
export function useTextScale(): number {
  const { fontScale } = useWindowDimensions();
  return Math.min(2, Platform.OS === "web" ? previewScale : fontScale);
}
