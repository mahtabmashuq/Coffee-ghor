import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { Appearance, Platform, useColorScheme } from "react-native";

import { AUTO, isSetting, looks, type LookId, type LookSetting } from "./looks";
import type { Look } from "./types";

/** Its own key. The saved progress knows nothing about looks. */
export const LOOK_KEY = "coffee-ghor-look";

let setting: LookSetting = "auto";
let loaded = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const emit = () => listeners.forEach((l) => l());

/**
 * The phone's own parts follow the look: status bar, native bars, keyboard, alerts, sheets.
 * "auto" gives them back to the phone. A browser has no such call, so there the page is told directly.
 */
function wear(next: LookSetting): void {
  if (Platform.OS !== "web") Appearance.setColorScheme(next === "auto" ? "auto" : looks[next].scheme);
}

// A browser can answer at once, so the first frame already has the right look.
if (Platform.OS === "web" && typeof window !== "undefined") {
  try { const saved = window.localStorage.getItem(LOOK_KEY); if (isSetting(saved)) setting = saved; } catch { /* private window */ }
  loaded = true;
}

/** Before the splash goes. Never holds the app up: a setting that cannot be read is Automatic. */
export async function openLook(): Promise<void> {
  if (loaded) return;
  let saved: string | null = null;
  try { saved = await AsyncStorage.getItem(LOOK_KEY); } catch { /* it cannot be read */ }
  if (loaded) return;
  if (isSetting(saved)) setting = saved;
  if (setting !== "auto") wear(setting);
  loaded = true;
  emit();
}
export const useLookLoaded = (): boolean => useSyncExternalStore(subscribe, () => loaded, () => loaded);

/** Changes the look on the spot. The picker goes through changeLook() in Wash.tsx, which crossfades. */
export function setLook(next: LookSetting): void {
  if (next === setting) return;
  setting = next;
  loaded = true;
  wear(next);
  emit();
  void AsyncStorage.setItem(LOOK_KEY, next).catch(() => {});
}
export const getLookSetting = (): LookSetting => setting;

/** What was chosen in Settings, and how to change it: "auto", "studio", "ember". */
export function useLookSetting(): [LookSetting, (next: LookSetting) => void] {
  return [useSyncExternalStore(subscribe, getLookSetting, getLookSetting), setLook];
}

export type ActiveLook = Look & { id: LookId };

/** The look on screen now, with Automatic already worked out. */
export function useLook(): ActiveLook {
  const [chosen] = useLookSetting();
  const phone = useColorScheme() === "dark" ? "dark" : "light";
  const id = chosen === "auto" ? AUTO[phone] : chosen;
  return active[id];
}
const active = Object.fromEntries(Object.entries(looks).map(([id, look]) => [id, { ...look, id }])) as Record<LookId, ActiveLook>;
export const lookOf = (id: LookId): ActiveLook => active[id];
