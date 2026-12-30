import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { State } from "@/core/index.ts";
import { afterMove, reviveRounds, roundOf, withRound, type Round } from "./roundRules";

/**
 * Which brew you are on, for each drink that needs the pot more than once. src/core knows how many there are
 * (plan(S, recipe).brews) but not how many are done.
 *
 *   const round = useRound(id, S.people);   // 1, 2, 3 ...
 *   setRound(id, S.people, round + 1);      // on "Start brew 2 of 3", together with the jump back to the pour step
 *
 * It is 1 again after Finish, after starting from the top, for another number of people, and after three hours.
 * store.ts calls openRounds(), followRounds() and clearRounds().
 */
const KEY = "coffee-ghor-round";
let rounds: readonly Round[] = [];
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function put(next: readonly Round[]): void {
  if (next === rounds) return;
  rounds = next;
  void (next.length ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  listeners.forEach((l) => l());
}

export async function openRounds(): Promise<void> {
  rounds = reviveRounds(await AsyncStorage.getItem(KEY).catch(() => null), Date.now());
}
export const followRounds = (from: State, to: State): void => put(afterMove(rounds, from, to));
export const clearRounds = (): void => put(rounds.length ? [] : rounds);

export const getRound = (drink: string, people: number): number => roundOf(rounds, drink, people, Date.now());
export const setRound = (drink: string, people: number, round: number): void => put(withRound(rounds, { drink, people, round, t: Date.now() }));
export const useRound = (drink: string, people: number): number => useSyncExternalStore(subscribe, () => getRound(drink, people), () => 1);
