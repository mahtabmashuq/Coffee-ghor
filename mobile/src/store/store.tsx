import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { STORAGE_KEY, defaults, loadState, makeAgain, resetSettings, saveState, type Reward, type State } from "@/core/index.ts";
import { confirm } from "@/features/pantry/confirm";
import { clearHeld, openHeld, releaseHeld } from "./held";
import { atRisk, halfMade, halfWords, type Half } from "./kitchenRules";
import { fresh, isCode } from "./placeRules";
import { clearPlaces, dropPlaces, followPlaces, getPlaces, openPlaces } from "./places";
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
  loaded = true;
  emit();
}

export const getState = (): State => state;

type Change = (S: State) => State;

function commit(before: State, to: State, change?: Change): void {
  state = to;
  followPlaces(before, to);
  followRounds(before, to);
  if (change === resetSettings) { clearPlaces(); clearRounds(); clearHeld(); }
  else if (isCode(before, to)) clearRounds();
  state = releaseHeld(before, to, fresh(getPlaces(), Date.now()).length > 0);
  followStep(before, state);
  persist();
  emit();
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
      commit(before, over.includes(next.drink) ? makeAgain(next) : next);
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
  if (risk.length) askFirst(change, risk); else commit(before, next, change);
  return state;
}

/** The drinks that are part way now, for a page that is about to change them and says so itself. */
export const halfMadeNow = (): Half[] => halfMade(state, getPlaces(), Date.now());

/** A drink nobody has been near for three hours starts from the top. True when that happened. Ask when the app opens or comes back. */
export function dropCold(): boolean {
  if (!isCold(state, Date.now())) return false;
  act(makeAgain);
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
