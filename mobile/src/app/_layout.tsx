import { AnekBangla_800ExtraBold } from "@expo-google-fonts/anek-bangla/800ExtraBold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { AtkinsonHyperlegibleNext_400Regular } from "@expo-google-fonts/atkinson-hyperlegible-next/400Regular";
import { AtkinsonHyperlegibleNext_600SemiBold } from "@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold";
import { AtkinsonHyperlegibleNext_700Bold } from "@expo-google-fonts/atkinson-hyperlegible-next/700Bold";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, usePathname, type Href } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { CATS, RECIPES, drinkIds } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { LookWash } from "@/look";
import { openLook, useLook, useLookLoaded } from "@/look/state";
import { getState, openStore, useLoaded } from "@/store/store";
import { radius, usePalette } from "@/theme";
import { TimerProvider } from "@/timer/TimerProvider";
import { Celebrations, ToastHost } from "@/ui";
import { useNativeHeader } from "@/ui/nativeHeader";

void SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ fade: true, duration: 260 });

/** Home is always underneath, whichever screen a link opens. */
export const unstable_settings = { anchor: "(tabs)" };

/** A tapped alert may only open a recipe's cook screen. Anything else in its data is ignored. */
function cookUrl(response: Notifications.NotificationResponse | null): string | null {
  const url = response?.notification.request.content.data?.url;
  return drinkIds().map((id) => `/cook/${id}`).find((known) => known === url) ?? null;
}

/** A link can name a drink or a topic that is not there. The screen then goes home by itself. */
const nameOf = (list: readonly { id: string; name: string }[], id: unknown) => list.find((x) => x.id === id)?.name ?? "";
type Route = { route: { params?: { id?: string; cat?: string } } };

export default function Root() {
  const [fonts, fontError] = useFonts({
    YoungSerif_400Regular, AnekBangla_800ExtraBold, AtkinsonHyperlegibleNext_400Regular, AtkinsonHyperlegibleNext_600SemiBold, AtkinsonHyperlegibleNext_700Bold,
  });
  const store = useLoaded(), dressed = useLookLoaded(), loaded = store && dressed;
  useEffect(() => { void openStore(); void openLook(); }, []);

  const dark = useLook().scheme === "dark";
  const p = usePalette();
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(p.bg).catch(() => {});
    // A browser's own parts, such as a text cursor, follow the look too.
    if (Platform.OS === "web") document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [p.bg, dark]);
  const theme = useMemo(() => {
    const base = dark ? DarkTheme : DefaultTheme;
    return { ...base, colors: { ...base.colors, primary: p.primary, background: p.bg, card: p.surface, text: p.ink, border: p.line } };
  }, [dark, p]);

  if (!loaded || !(fonts || fontError)) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: p.bg }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ThemeProvider value={theme}>
          <TimerProvider>
            <StatusBar style="auto" />
            <Screens />
            <LookWash />
            <Celebrations />
            <ToastHost />
          </TimerProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Screens() {
  const p = usePalette();
  const reduced = useStill();
  const bar = useNativeHeader();
  const path = usePathname();
  const at = useRef(path);
  useEffect(() => { at.current = path; }, [path]);
  // Until the first screen is in place the splash is still up, and nothing may slide.
  const [opening, setOpening] = useState<{ to: string | null } | "done" | null>(null);

  useEffect(() => {
    const S = getState();
    let tapped: string | null = null;
    if (Platform.OS !== "web") {
      tapped = cookUrl(Notifications.getLastNotificationResponse());
      Notifications.clearLastNotificationResponse();
    }
    let to: string | null = null;
    if (!S.setupDone) {
      to = "/welcome";
      router.replace(to as Href);
    } else {
      // Back to the pot: a recipe that was open when the app closed opens again, with home behind it.
      to = tapped ?? (at.current === "/" && S.view === "cook" ? `/cook/${S.drink}` : null);
      if (to === at.current) to = null;
      if (to) router.push(to as Href);
    }
    setOpening({ to });
  }, []);

  useEffect(() => {
    if (!opening || opening === "done") return;
    const open = () => { setOpening("done"); SplashScreen.hide(); };
    if (!opening.to || opening.to === path) {
      const id = requestAnimationFrame(open);
      return () => cancelAnimationFrame(id);
    }
    // Never leave anyone looking at the splash.
    const id = setTimeout(open, 1500);
    return () => clearTimeout(id);
  }, [opening, path]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      Notifications.clearLastNotificationResponse();
      const url = cookUrl(r);
      if (!url || url === at.current || !getState().setupDone) return;
      if (router.canDismiss()) router.dismissAll();
      router.push(url as Href);
    });
    return () => sub.remove();
  }, []);

  const move = (animation: "default" | "fade" | "slide_from_bottom") => (opening !== "done" ? "none" : reduced ? "fade" : animation);
  const ios = Platform.OS === "ios";
  // iPhone rounds a sheet to match its own screen when it is not told how.
  const sheet = { presentation: "formSheet", sheetGrabberVisible: true, sheetCornerRadius: ios ? undefined : radius.sheet, animation: reduced && Platform.OS === "android" ? "fade" : "default" } as const;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.bg }, animation: move("default") }}>
      {/* The title is what the back button says to VoiceOver and in its long press list. */}
      <Stack.Screen name="(tabs)" options={{ title: "Coffee Ghor" }} />
      {/* A picture fills the top, so there is no bar: the way back floats on it. The title is for VoiceOver and the long press list. */}
      <Stack.Screen name="drink/[id]" options={({ route }: Route) => ({ title: nameOf(RECIPES, route.params?.id) })} />
      {/* One stray swipe must not drop someone out of a recipe with a pot on the flame. */}
      <Stack.Screen name="cook/[id]" options={{ gestureEnabled: false, animation: move("slide_from_bottom") }} />
      <Stack.Screen name="done/[t]" options={{ gestureEnabled: false, animation: move("fade") }} />
      <Stack.Screen name="learn/[cat]" options={({ route }: Route) => bar(nameOf(CATS, route.params?.cat))} />
      <Stack.Screen name="quiz/[cat]" options={({ route }: Route) => bar(`${nameOf(CATS, route.params?.cat)} quiz`)} />
      <Stack.Screen name="equipment" options={bar("Equipment")} />
      <Stack.Screen name="settings" options={bar("Settings")} />
      <Stack.Screen name="welcome" options={{ gestureEnabled: false, animation: move("fade") }} />
      {/* One height each on Android: with several, a footer sits below the visible part of the sheet. */}
      <Stack.Screen name="rate/[t]" options={{ ...sheet, sheetAllowedDetents: ios ? [1] : [0.92] }} />
      <Stack.Screen name="xp" options={{ ...sheet, sheetAllowedDetents: ios ? [0.55, 1] : [0.92] }} />
      <Stack.Screen name="transfer" options={{ ...sheet, sheetAllowedDetents: ios ? [1] : [0.92] }} />
    </Stack>
  );
}
