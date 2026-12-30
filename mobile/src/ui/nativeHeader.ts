import { isLiquidGlassAvailable } from "expo-glass-effect";
import type { NativeStackNavigationOptions } from "expo-router/native-stack";
import { Platform, useWindowDimensions } from "react-native";

import { fonts, usePalette } from "@/theme";
import { useTextScale } from "./textScale";

/** iPhone draws its own bar at the top of a screen. Set this to false and every screen has our <Header> again. */
export const NATIVE_BAR: boolean = Platform.OS === "ios";

/** The bar before iOS 26 has a colour of its own. The glass one must not: a colour there hides the large title. */
const glass = NATIVE_BAR && isLiquidGlassAvailable();

/** Young Serif is at most this wide for each letter, counted over every title in the app. */
const LETTER = 0.57;
/** The back button and the margins around the title. */
const SIDES = 96;

/** Stack options for a screen's bar. Pair it with `nativeHeader` on its <Screen>. Android and the web get none: they draw <Header>. */
export function useNativeHeader() {
  const p = usePalette();
  // The bar does not follow the phone's text size when the font is ours. Titles stop at 1.3 everywhere.
  const scale = Math.min(1.3, useTextScale());
  const { width } = useWindowDimensions();
  return (title: string, { large = false }: { large?: boolean } = {}): NativeStackNavigationOptions => {
    if (!NATIVE_BAR) return { headerShown: false };
    // '400' is needed: without it the bar asks Young Serif for a bold it does not have.
    const face = { fontFamily: fonts.display, fontWeight: "400", color: p.ink } as const;
    // A long name at a large text size gets smaller, so it is never cut off with dots.
    const fits = (width - SIDES) / (LETTER * Math.max(1, title.length));
    return {
      headerShown: true, title,
      headerTintColor: p.primary, headerBackButtonDisplayMode: "minimal",
      headerTitleStyle: { ...face, fontSize: Math.floor(Math.min(20 * scale, fits)) },
      ...(large && { headerLargeTitleEnabled: true, headerLargeTitleStyle: { ...face, fontSize: Math.round(32 * scale) } }),
      // The thin line shows only while something is behind the bar. Glass has its own soft edge.
      headerShadowVisible: !glass, headerLargeTitleShadowVisible: false,
      // Transparent keeps the page under the bar before iOS 26 too, so <Screen> has one set of insets to think about.
      ...(!glass && { headerTransparent: true, headerStyle: { backgroundColor: p.bg }, headerLargeStyle: { backgroundColor: p.bg } }),
      // From iOS 27 a bar can shrink while you scroll. The way back stays put, for the same reason the tab bar does.
      unstable_nativeProps: { headerConfig: { minimizationBehavior: "never" } },
    };
  };
}
