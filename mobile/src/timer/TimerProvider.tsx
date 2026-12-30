import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { usePathname } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { AccessibilityInfo, AppState, Dimensions, Platform, View, type HostInstance } from "react-native";

import { RECIPES, buildSteps, recipeById, type DrinkId } from "@/core/index.ts";
import { alertWords } from "@/features/cook/words";
import { feel } from "@/lib/feel";
import { getState } from "@/store/store";
import { toast } from "@/ui";
import { cancelAlert, cannotRing, clearAlerts, mayBeLate, scheduleAlert } from "./alerts";
import { STALE, isDone, isFresh, reviveTimer, secondsLeft, type RunningTimer } from "./clock";

const KEY = "coffee-ghor-timer";
const DRINKS = RECIPES.map((r) => r.id);
/** In the app the sound, 11.4 s long, comes again this often, this many times, until someone touches the screen. */
const EVERY = 12_000, TIMES = 5;
/** A tap that was already on its way when the timer ended is not an answer to it. */
const REFLEX = 700;

type StartArgs = {
  drink: string; step: number; seconds: number;
  /** @deprecated The alert writes its own words. */
  title?: string;
  /** @deprecated */
  body?: string;
};
type TimerValue = {
  timer: RunningTimer | null;
  left: number;
  done: boolean;
  /** It is done, and nobody has touched the phone since. */
  ringing: boolean;
  start: (a: StartArgs) => void;
  stop: () => void;
  /** Someone has seen that it is done: ends the ringing and the second alert. The timer stays until it is stopped. */
  quiet: () => void;
  /** Sets the running timer's alert again, after the phone began to allow exact alarms. False when there is none to set. */
  rearm: () => Promise<boolean>;
  /** The running timer, only if it belongs to this drink and step. */
  forStep: (drink: string, step: number) => RunningTimer | null;
};

const Ctx = createContext<TimerValue | null>(null);
const Fresh = createContext<RunningTimer | null>(null);

/** What a timer says when it is done, in the words of its step as the kitchen is now. */
function wordsFor(t: RunningTimer): { title: string; body: string } {
  const S = getState(), recipe = recipeById(t.drink as DrinkId), steps = buildSteps(S, recipe);
  return alertWords(recipe.name, steps[t.step]?.t, steps[t.step + 1]?.t, S.lang);
}
const setAlert = async (t: RunningTimer): Promise<string | null> => scheduleAlert({ endAt: t.endAt, url: `/cook/${t.drink}`, ...wordsFor(t) });

type Shown = RefObject<HostInstance | null>;
const rows = new Set<Shown>();
/** A row that shows the timer, on the screen in front. Returns what to do when it is gone. */
export function showsTimer(row: Shown): () => void {
  rows.add(row);
  return () => { rows.delete(row); };
}
/** Says which pot it is, unless a row that shows it is in view. Then a toast would only cover it. */
function tell(t: RunningTimer): void {
  const { title } = wordsFor(t), row = [...rows].find((r) => r.current)?.current;
  const say = () => toast(title, { icon: "clock" });
  if (!row) { say(); return; }
  row.measureInWindow((_x, y, _w, h) => {
    if (h > 0 && y >= 0 && y + h <= Dimensions.get("window").height) AccessibilityInfo.announceForAccessibility(title);
    else say();
  });
}

export function TimerProvider({ children }: { children: ReactNode }) {
  const [timer, setTimer] = useState<RunningTimer | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [ringing, setRinging] = useState(false);
  const live = useRef<RunningTimer | null>(null);
  const path = usePathname();
  const here = useRef(path);
  const chime = useAudioPlayer(require("../../assets/sounds/timer_ring.wav"));
  const warned = useRef(false);

  // Without this an iPhone with its mute switch on would let the pot burn in silence. Music only gets quieter for the chime.
  useEffect(() => {
    if (Platform.OS !== "web") void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {});
  }, []);

  const put = useCallback((t: RunningTimer | null) => {
    live.current = t;
    setTimer(t);
    setNow(Date.now());
    void (t ? AsyncStorage.setItem(KEY, JSON.stringify(t)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  }, []);

  /* ---------- Ringing ---------- */
  const bell = useRef<{ since: number; id?: ReturnType<typeof setInterval> } | null>(null);
  /** The end times of the timer that last rang here, and of the one that has been seen to. */
  const rang = useRef(0), seen = useRef(0);

  const hush = useCallback(() => {
    if (!bell.current) return;
    clearInterval(bell.current.id);
    bell.current = null;
    try { chime.pause(); } catch { /* the player is already gone */ }
    setRinging(false);
  }, [chime]);

  const quiet = useCallback(() => {
    hush();
    const t = live.current;
    if (!t || seen.current === t.endAt || !isDone(t, Date.now())) return;
    seen.current = t.endAt;
    void cancelAlert(t.alertId);
  }, [hush]);

  const ring = useCallback((t: RunningTimer) => {
    if (rang.current === t.endAt || seen.current === t.endAt) return;
    rang.current = t.endAt;
    hush();
    const mine: { since: number; id?: ReturnType<typeof setInterval> } = { since: Date.now() };
    bell.current = mine;
    setRinging(true);
    let count = 0;
    const once = () => {
      if (count++ === TIMES) { hush(); return; }
      feel.warn();
      void chime.seekTo(0).catch(() => {}).then(() => { if (bell.current === mine) chime.play(); }).catch(() => {});
    };
    once();
    mine.id = setInterval(once, EVERY);
    // The steps show it themselves. Anywhere else the sound alone does not say which pot it is.
    if (!here.current.startsWith("/cook/")) tell(t);
  }, [chime, hush]);

  /** Any touch, anywhere in the app, and any change of screen. The touch itself still does what it was meant to do. */
  const touched = useCallback(() => {
    const since = bell.current?.since;
    if (since === undefined || Date.now() - since > REFLEX) quiet();
    return false;
  }, [quiet]);
  useEffect(() => { here.current = path; touched(); }, [path, touched]);
  useEffect(() => () => clearInterval(bell.current?.id), []);

  const rearm = useCallback(async () => {
    const t = live.current;
    if (!t || isDone(t, Date.now())) return false;
    const alertId = await setAlert(t);
    if (!alertId) return false;
    const current = live.current;
    if (current?.endAt !== t.endAt || seen.current === t.endAt) { void cancelAlert(alertId); return false; }
    void cancelAlert(current.alertId);
    put({ ...current, alertId });
    return true;
  }, [put]);

  // A timer outlives the app being closed: pick it up again on launch.
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (live.current) return;
      const t = reviveTimer(raw, Date.now(), DRINKS);
      if (!t) { void clearAlerts(); return; }
      put(t);
      // Opening the app is an answer to an alert that has rung.
      if (AppState.currentState !== "background") quiet();
      // A force stop takes Android's alarms away without a word.
      if (Platform.OS === "android" && t.alertId) void rearm();
    }).catch(() => {});
  }, [put, quiet, rearm]);

  useEffect(() => {
    if (!timer) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const t = Date.now();
      // Nothing is drawn again until a number changes.
      setNow((n) => (secondsLeft(timer, n) === secondsLeft(timer, t) && isDone(timer, n) === isDone(timer, t) ? n : t));
      if (!isDone(timer, t)) return;
      clearInterval(id);
      // While the phone is away the alerts do the ringing, and the browser has none. "inactive" is still on screen: iPhone
      // says it while Control Centre is open, and then no banner shows either.
      if (Platform.OS !== "web" && AppState.currentState === "background") return;
      // Seconds late means the phone was away: the alert has rung, and the person is here now.
      if (timer.alertId && t - timer.endAt >= 3000) quiet();
      else ring(timer);
    };
    if (!isDone(timer, Date.now())) id = setInterval(tick, 250);
    // A row about a pot nobody came back to goes away by itself.
    const old = setTimeout(() => setNow(Date.now()), Math.max(0, timer.endAt + STALE - Date.now()) + 100);
    const sub = AppState.addEventListener("change", (s) => {
      // Locked or left while it was ringing, and nobody has touched it: the second alert takes over.
      if (s === "background") { if (Platform.OS !== "web") hush(); return; }
      if (s !== "active") return;
      if (isDone(timer, Date.now()) && timer.alertId) { setNow(Date.now()); quiet(); return; }
      if (id !== undefined) tick();
      // Alerts may just have been switched on in the settings.
      if (!timer.alertId && !isDone(timer, Date.now())) void cannotRing().then((never) => { if (!never) void rearm(); });
    });
    return () => { clearInterval(id); clearTimeout(old); sub.remove(); };
  }, [timer, ring, quiet, hush, rearm]);

  /* ---------- Starting and stopping ---------- */
  const stop = useCallback(() => {
    hush();
    void cancelAlert(live.current?.alertId);
    put(null);
  }, [put, hush]);

  const start = useCallback((a: StartArgs) => {
    hush();
    void cancelAlert(live.current?.alertId);
    const t: RunningTimer = { drink: a.drink, step: a.step, total: a.seconds, endAt: Date.now() + a.seconds * 1000, alertId: null };
    put(t);
    const warn = (text: string) => { warned.current = true; toast(text, { icon: "clock" }); };
    void setAlert(t).then(async (alertId) => {
      // Stopped, replaced or seen to while the permission prompt was open: these alerts must not fire.
      if (live.current?.endAt !== t.endAt || seen.current === t.endAt) { void cancelAlert(alertId); return; }
      // Coming back from the prompt can have set them already.
      if (alertId) { void cancelAlert(live.current.alertId); put({ ...t, alertId }); }
      if (warned.current) return;
      const never = await cannotRing(), late = !never && await mayBeLate();
      if (warned.current || live.current?.endAt !== t.endAt) return;
      if (never) warn("This only rings while Coffee Ghor is open. Pantry has the setting.");
      else if (late) warn("If you lock the phone, this may ring late. Pantry has the setting.");
    });
  }, [put, hush]);

  const left = timer ? secondsLeft(timer, now) : 0, done = !!timer && isDone(timer, now);
  const value = useMemo<TimerValue>(() => ({
    timer, left, done, ringing, start, stop, quiet, rearm,
    forStep: (drink, step) => (timer && timer.drink === drink && timer.step === step ? timer : null),
  }), [timer, left, done, ringing, start, stop, quiet, rearm]);

  return (
    <Ctx.Provider value={value}>
      <Fresh.Provider value={isFresh(timer, now) ? timer : null}>
        <View style={{ flex: 1 }} onStartShouldSetResponderCapture={touched}>{children}</View>
      </Fresh.Provider>
    </Ctx.Provider>
  );
}

/** The timer and its seconds. A component that reads it draws again every second. */
export function useTimer(): TimerValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTimer needs TimerProvider");
  return v;
}

/** The running timer, or one that ended less than ten minutes ago. It changes when one starts, stops or grows old, never with the seconds. */
export const useFreshTimer = (): RunningTimer | null => useContext(Fresh);
