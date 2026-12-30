import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { Fix, State } from "@/core/index.ts";
import { release, reviveHeld, withFix, withoutChosen, type From } from "./heldRules";

/** Where the advice waits. store.ts calls openHeld(), releaseHeld(), heldChosen() and clearHeld(); screens use holdFix() in pending.ts and useDrink() in store.tsx. */
const KEY = "coffee-ghor-pending";
let held: readonly Fix[] = [];
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function put(next: readonly Fix[]): void {
  if (next === held) return;
  held = next;
  void (next.length ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  listeners.forEach((l) => l());
}

export async function openHeld(): Promise<void> { held = reviveHeld(await AsyncStorage.getItem(KEY).catch(() => null)); }
export const getHeld = (): readonly Fix[] => held;
export const useHeld = (): readonly Fix[] => useSyncExternalStore(subscribe, getHeld, getHeld);
export const addHeld = (fix: Fix): void => put(withFix(held, fix));
/** This advice counts at once, so an older one about the same setting no longer waits. */
export const dropHeld = ([key]: Fix): void => { if (held.some((x) => x[0] === key)) put(held.filter((x) => x[0] !== key)); };
export const clearHeld = (): void => put(held.length ? [] : held);
/** Something was chosen by hand on a recipe page that looked like `page`. */
export const heldChosen = (page: State, to: State): void => put(withoutChosen(held, page, to));
/** The state with the advice in it, when its time has come. */
export function releaseHeld(from: State, to: State, waiting: boolean, by?: From): State {
  const next = release(held, from, to, waiting, by);
  put(next.held);
  return next.state;
}
