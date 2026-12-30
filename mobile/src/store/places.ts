import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { DrinkId, State } from "@/core/index.ts";
import { goTo, keep, revivePlaces, type Place } from "./placeRules";

/**
 * Your place in the drinks you left half way, so that looking at another recipe never loses it. The drink you are on now
 * keeps its place in the state itself; these are the others, at most three, for three hours. The web app and progress
 * codes know nothing of them. store.ts calls openPlaces() and followPlaces(); screens use the rest.
 */
const KEY = "coffee-ghor-places";
let places: readonly Place[] = [];
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function put(next: readonly Place[]): void {
  if (next === places) return;
  places = next;
  void (next.length ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  listeners.forEach((l) => l());
}

export async function openPlaces(): Promise<void> {
  places = revivePlaces(await AsyncStorage.getItem(KEY).catch(() => null), Date.now());
}
export const followPlaces = (from: State, to: State): void => put(keep(places, from, to, Date.now()));
/** For drinks that start over. */
export const dropPlaces = (drinks: readonly string[]): void => { if (places.some((p) => drinks.includes(p.drink))) put(places.filter((p) => !drinks.includes(p.drink))); };
export const getPlaces = (): readonly Place[] => places;
export const clearPlaces = (): void => put(places.length ? [] : places);

/** Newest first. Never the drink you are on now, if that is part way itself. */
export const usePlaces = (): readonly Place[] => useSyncExternalStore(subscribe, () => places, () => places);

/**
 * Opens a drink's steps, for act(): the place you left it at, with its people and its options, or the top.
 * With `step` it goes to that step instead. Use it wherever a drink that is not the current one is opened to cook.
 */
export const openDrink = (S: State, drink: DrinkId, step?: number): State => goTo(S, places.find((p) => p.drink === drink) ?? null, drink, step);
