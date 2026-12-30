import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { STORAGE_KEY, defaults, loadState, resetSettings, saveState, type Reward, type State } from "@/core/index.ts";
import { clearPlaces, followPlaces, openPlaces } from "./places";
import { followRound, openRound } from "./rounds";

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
  await Promise.all([openPlaces(), openRound()]);
  state = loadState(json);
  loaded = true;
  emit();
}

export const getState = (): State => state;

/** Applies a pure action from src/core. Returns the new state. */
export function act(change: (S: State) => State): State {
  const next = change(state);
  if (next !== state) {
    const before = state;
    state = next;
    persist();
    followPlaces(before, next);
    followRound(before, next);
    if (change === resetSettings) clearPlaces();
    emit();
  }
  return state;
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
