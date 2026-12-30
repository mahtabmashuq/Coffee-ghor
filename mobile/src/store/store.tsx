import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { STORAGE_KEY, defaults, loadState, makeAgain, resetSettings, saveState, type DrinkId, type Reward, type State } from "@/core/index.ts";
import { confirm } from "@/features/pantry/confirm";
import { clearHeld, getHeld, heldChosen, openHeld, releaseHeld, useHeld } from "./held";
import type { From } from "./heldRules";
import { atRisk, halfMade, halfWords, type Half } from "./kitchenRules";
import { drinkPage } from "./pageRules";
import { fresh, isCode, partWay } from "./placeRules";
import { clearPlaces, dropPlaces, followPlaces, getPlaces, openPlaces, usePlaces } from "./places";
import { clearRounds, followRounds, openRounds } from "./rounds";
import { followStep, isCold, openStepTime } from "./stepTime";

/**
 * One store outside React, so an action always sees the newest state. A second tap in the same frame
 * reads what the first tap wrote, which is what keeps a double tap from logging a drink twice.
 */
let state: State = defaults();
let loaded = false;
let rewards: Reward[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

// Saves are written one after another, so an older save can never land on top of a newer one.
let writing: Promise<void> = Promise.resolve();
let queued = false;
function persist() {
  if (queued) return;
  queued = true;
  writing = writing.then(() => {
    queued = false;
    return AsyncStorage.setItem(STORAGE_KEY, saveState(state));
  }).catch(() => {});
}

export async function openStore(): Promise<void> {
  if (loaded) return;
  let json: string | null = null;
  // A second try, because opening as a new kitchen means the next save replaces the old one for good.
  try { json = await AsyncStorage.getItem(STORAGE_KEY).catch(() => AsyncStorage.getItem(STORAGE_KEY)); } catch { /* it cannot be read at all */ }
  state = loadState(json);
  await Promise.all([openPlaces(), openRounds(), openHeld(), openStepTime(state)]);
  // Nothing is on the stove, and nobody has seen a page yet: advice that still waits goes in now.
  if (!partWay(state) && state.view !== "cook") {
    const was = state;
    state = releaseHeld(was, was, fresh(getPlaces(), Date.now()).length > 0, "reset");
    if (state !== was) persist();
  }
  loaded = true;
  emit();
}

export const getState = (): State => state;

type Change = (S: State) => State;

type StartOver = (is: (drink: string) => boolean) => void;
const overs = new Set<StartOver>();
/** Calls back when drinks go again from the top, or with new amounts. The timer listens: one that runs is then about an earlier pot. */
export const onStartOver = (l: StartOver) => { overs.add(l); return () => { overs.delete(l); }; };

type Kind = {
  /** The change itself, for the ones the store has to know. */
  change?: Change;
  /** The drinks it starts over. */
  over?: readonly string[];
  /** What it means for advice that waits: see heldRules.ts. */
  by?: From;
};
function commit(before: State, to: State, { change, over = [], by }: Kind = {}): void {
  state = to;
  followPlaces(before, to);
  followRounds(before, to);
  if (change === resetSettings) { clearPlaces(); clearRounds(); clearHeld(); }
  else if (isCode(before, to)) clearRounds();
  state = releaseHeld(before, to, fresh(getPlaces(), Date.now()).length > 0, by);
  followStep(before, state);
  persist();
  emit();
  const all = change === resetSettings || isCode(before, to);
  if (all || over.length) overs.forEach((l) => l((drink) => all || over.includes(drink)));
}

let asking = false;
/** Another pot or jug means other amounts, or other steps, for what is already in the pot. So it is asked first, wherever the change comes from. */
function askFirst(change: Change, risk: readonly Half[]): void {
  if (asking) return; // a button that is held down asks once
  asking = true;
  confirm({
    title: "Start again from step 1?",
    text: `This changes the recipe for what you are making: ${halfWords(risk)}. It would start over.`,
    yes: "Change and start over",
    onYes: () => {
      asking = false;
      const before = state, next = change(before), over = atRisk(before, next, getPlaces(), Date.now()).map((h) => h.drink);
      if (next === before) return;
      dropPlaces(over);
      const reset = over.includes(next.drink);
      commit(before, reset ? makeAgain(next) : next, { over, by: reset ? "reset" : undefined });
    },
    onNo: () => { asking = false; },
  });
}

/**
 * Applies a pure action from src/core. Returns the new state. When it would send a drink that is part way to other steps or
 * other amounts, nothing changes until the person has said yes, and the state that comes back is the old one.
 */
export function act(change: Change): State {
  const before = state, next = change(before);
  if (next === before) return state;
  // Reset settings has asked in its own words.
  const risk = change === resetSettings ? [] : atRisk(before, next, getPlaces(), Date.now());
  if (risk.length) askFirst(change, risk); else commit(before, next, { change });
  return state;
}

/** What the recipe page of a drink shows: see pageRules.ts. */
export function useDrink(drink: DrinkId): State {
  return usePages()(drink);
}
/** The same for a page that names drinks, such as Home: what each one's own page would show. */
export function usePages(): (drink: DrinkId) => State {
  const S = useAppState(), places = usePlaces(), held = useHeld();
  return (drink) => drinkPage(S, drink, places, held, Date.now());
}
/**
 * For the choices and the buttons of a recipe page. `change` starts from what that page shows, so what you see is what is
 * started. Never for the kitchen: that is act(), which asks first.
 */
export function actOnDrink(drink: DrinkId, change: Change): void {
  const before = state, page = drinkPage(before, drink, getPlaces(), getHeld(), Date.now()), next = change(page);
  if (next === before) return;
  heldChosen(page, next);
  // From the top, or with new amounts: the page has said so, and the old place is given up.
  const over = next.step === 0 ? [drink] : [];
  dropPlaces(over);
  commit(before, next, { over, by: "shown" });
}

/** The drinks that are part way now, for a page that is about to change them and says so itself. */
export const halfMadeNow = (): Half[] => halfMade(state, getPlaces(), Date.now());

/** A drink nobody has been near for three hours starts from the top. True when that happened. Ask when the app opens or comes back. */
export function dropCold(): boolean {
  if (!isCold(state, Date.now())) return false;
  commit(state, makeAgain(state), { over: [state.drink], by: "reset" });
  return true;
}

/** For actions that earn XP: applies the state and queues any level-up or badge for <Celebrations>. */
export function actRewarded<T extends { state: State; reward: Reward }>(run: (S: State) => T, opts: { quiet?: boolean } = {}): T {
  const res = run(state);
  if (!opts.quiet && (res.reward.up || res.reward.badges.length || res.reward.gained > 0)) rewards = [...rewards, res.reward];
  act(() => res.state);
  if (!opts.quiet) emit();
  return res;
}

export function takeReward(): void { rewards = rewards.slice(1); emit(); }

export const useAppState = (): State => useSyncExternalStore(subscribe, getState, getState);
export const useLoaded = (): boolean => useSyncExternalStore(subscribe, () => loaded, () => loaded);
export const useNextReward = (): Reward | null => useSyncExternalStore(subscribe, () => rewards[0] ?? null, () => null);
