import AsyncStorage from "@react-native-async-storage/async-storage";

import type { State } from "@/core/index.ts";
import { OLD, partWay } from "./placeRules";

/**
 * When the drink you are on last moved. The save itself cannot say it, because the web app shares its shape. The drinks you
 * left have their own time, in places.ts. store.ts calls openStepTime() and followStep().
 */
const KEY = "coffee-ghor-step-time";
let at: number | null = null;

function put(next: number | null): void {
  at = next;
  void (next ? AsyncStorage.setItem(KEY, String(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
}

/** Without a time, a save from before this was kept counts from now. */
export async function openStepTime(S: State): Promise<void> {
  const raw = Number(await AsyncStorage.getItem(KEY).catch(() => null));
  at = raw > 0 && raw <= Date.now() ? raw : null;
  if (!at && partWay(S)) put(Date.now());
}
export function followStep(from: State, to: State): void {
  if (!partWay(to)) { if (at) put(null); }
  else if (to.step !== from.step || to.drink !== from.drink || to.view !== from.view) put(Date.now());
}
/** Starting a timer is also being at the stove. No timer lasts as long as OLD, so a drink with one running is never old. */
export const touchStep = (): void => { if (at) put(Date.now()); };
/** Nobody has been near it for three hours. That is not part way, it is cold. */
export const isCold = (S: State, now: number): boolean => partWay(S) && !!at && now - at >= OLD;
