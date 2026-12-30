import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Fix, State } from "@/core/index.ts";
import { release, reviveHeld, withFix } from "./heldRules";

/** Where the advice waits. store.ts calls openHeld(), releaseHeld() and clearHeld(); screens use holdFix() in pending.ts. */
const KEY = "coffee-ghor-pending";
let held: readonly Fix[] = [];

function put(next: readonly Fix[]): void {
  if (next === held) return;
  held = next;
  void (next.length ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
}

export async function openHeld(): Promise<void> { held = reviveHeld(await AsyncStorage.getItem(KEY).catch(() => null)); }
export const addHeld = (fix: Fix): void => put(withFix(held, fix));
export const clearHeld = (): void => put(held.length ? [] : held);
/** The state with the advice in it, when its time has come. */
export function releaseHeld(from: State, to: State, waiting: boolean): State {
  const next = release(held, from, to, waiting);
  put(next.held);
  return next.state;
}
