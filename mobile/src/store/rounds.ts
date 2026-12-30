import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { State } from "@/core/index.ts";
import { reviveRound, roundEnds, roundOf, type Round } from "./roundRules";

/**
 * Which brew you are on, for a drink that needs the pot more than once. src/core knows how many there are
 * (plan(S, recipe).brews) but not how many are done.
 *
 *   const round = useRound(id, S.people);   // 1, 2, 3 ...
 *   setRound(id, S.people, round + 1);      // on "Start brew 2 of 3", together with the jump back to the pour step
 *
 * It is 1 again after Finish, after starting from the top, for another number of people, and after three hours.
 * store.ts calls openRound() and followRound().
 */
const KEY = "coffee-ghor-round";
let now: Round | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function put(next: Round | null): void {
  now = next;
  void (next ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  listeners.forEach((l) => l());
}

export async function openRound(): Promise<void> {
  now = reviveRound(await AsyncStorage.getItem(KEY).catch(() => null), Date.now());
}
export function followRound(from: State, to: State): void { if (roundEnds(now, from, to)) put(null); }

export const getRound = (drink: string, people: number): number => roundOf(now, drink, people, Date.now());
export const setRound = (drink: string, people: number, round: number): void => put(round > 1 ? { drink, people, round, t: Date.now() } : null);
export const useRound = (drink: string, people: number): number => useSyncExternalStore(subscribe, () => getRound(drink, people), () => 1);
