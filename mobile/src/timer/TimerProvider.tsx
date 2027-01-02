import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { usePathname } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { AccessibilityInfo, AppState, Dimensions, Platform, View, type HostInstance } from "react-native";

import { RECIPES, buildSteps, plan, recipeById, type DrinkId } from "@/core/index.ts";
import { alertWords } from "@/features/cook/words";
import { feel } from "@/lib/feel";
import { getRound } from "@/store/rounds";
import { touchStep } from "@/store/stepTime";
import { getState, onStartOver } from "@/store/store";
import { toast } from "@/ui";
import { cancelAlert, cannotRing, clearAlerts, mayBeLate, onAlertTap, ringsItself, scheduleAlert } from "./alerts";
import { STALE, asEarlier, isDone, isFresh, reviveTimer, secondsLeft, type RunningTimer } from "./clock";
import { afterOf, titleOf } from "./names";

const KEY = "coffee-ghor-timer";
const DRINKS = RECIPES.map((r) => r.id);
/** In the app the sound, 11.4 s long, comes again this often, this many times, until someone touches the screen. */
const EVERY = 12_000, TIMES = 5;
/** A tap that was already on its way when the timer ended is not an answer to it. */
const REFLEX = 700;

type StartArgs = {
  drink: string; step: number; seconds: number;
  /** Which pot it is about. Left out, it is the one the drink is on. */
  round?: number;
  /** The step's title in both languages. Left out, it is the title of that step now. */
  title?: RunningTimer["title"];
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
  /** The running timer, only if it belongs to this drink, step and pot. */
  forStep: (drink: string, step: number, round?: number) => RunningTimer | null;
};

const Ctx = createContext<TimerValue | null>(null);
const Fresh = createContext<RunningTimer | null>(null);

/** What a timer says when it is done, in the language of the steps now. */
function wordsFor(t: RunningTimer): { title: string; body: string } {
  const S = getState(), recipe = recipeById(t.drink as DrinkId), now = { steps: buildSteps(S, recipe), lang: S.lang };
  return alertWords(recipe.name, titleOf(t, now) ?? undefined, afterOf(t, now), S.lang);
}
/** The title of a step in the drink that is being made, in both languages. */
function titleNow(drink: string, step: number): RunningTimer["title"] {
  const S = getState();
  if (S.drink !== drink) return undefined;
  const r = recipeById(S.drink), p = plan(S, r), en = buildSteps(S, r, p, "en")[step]?.t, bn = buildSteps(S, r, p, "bn")[step]?.t;
  return en && bn ? { en, bn } : undefined;
}
const setAlert = async (t: RunningTimer): Promise<string | null> => scheduleAlert({ endAt: t.endAt, url: `/cook/${t.drink}`, ...wordsFor(t) });

type Shown = RefObject<HostInstance | null>;
const rows = new Set<Shown>();
/** A row that shows the timer, on the screen in front. Returns what to do when it is gone. */
export function showsTimer(row: Shown): () => void {
  rows.add(row);
  return () => { rows.delete(row); };
}
/** Says which pot it is for as long as it rings, unless a row that shows it is in view. Then a toast would only cover it. */
function tell(t: RunningTimer, rings: () => boolean, keep: (letGo: () => void) => void): void {
  const { title } = wordsFor(t), row = [...rows].find((r) => r.current)?.current;
  const say = () => { const letGo = toast(title, { icon: "clock", stay: rings() }); if (rings()) keep(letGo); };
  if (!row) { say(); return; }
  row.measureInWindow((_x, y, _w, h) => {
    if (h > 0 && y >= 0 && y + h <= Dimensions.get("window").height) AccessibilityInfo.announceForAccessibility(title);
    else say();
  });
}

/** `letGo`: the words that stay on the screen for as long as it rings may go. */
type Bell = { since: number; id?: ReturnType<typeof setInterval>; letGo?: () => void };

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
  const bell = useRef<Bell | null>(null);
  /** The end times of the timer that last rang here, and of the one that has been seen to. */
  const rang = useRef(0), seen = useRef(0);
  /** The end time of the timer whose alert rings by itself while the app is open. Until that is certain, the app rings too. */
  const alarm = useRef(0);
  const askAlarm = useCallback(async (t: RunningTimer) => { alarm.current = t.alertId && (await ringsItself()) ? t.endAt : 0; }, []);

  const hush = useCallback(() => {
    if (!bell.current) return;
    clearInterval(bell.current.id);
    bell.current.letGo?.();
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
    const mine: Bell = { since: Date.now() };
    bell.current = mine;
    setRinging(true);
    let count = 0;
    const once = () => {
      if (count++ === TIMES) { hush(); return; }
      feel.warn();
      if (alarm.current === t.endAt) return;
      void chime.seekTo(0).catch(() => {}).then(() => { if (bell.current === mine) chime.play(); }).catch(() => {});
    };
    once();
    mine.id = setInterval(once, EVERY);
    // The steps show it themselves. Anywhere else the sound alone does not say which pot it is.
    if (!here.current.startsWith("/cook/")) tell(t, () => bell.current === mine, (letGo) => { mine.letGo = letGo; });
  }, [chime, hush]);

  /** Any touch, anywhere in the app, and any change of screen. The touch itself still does what it was meant to do. */
  const touched = useCallback(() => {
    const since = bell.current?.since;
    if (since === undefined || Date.now() - since > REFLEX) quiet();
    return false;
  }, [quiet]);
  useEffect(() => { here.current = path; touched(); }, [path, touched]);
  useEffect(() => () => clearInterval(bell.current?.id), []);
  // A tap on the alert is not a touch in here, and the screen it opens may be the one that is open.
  useEffect(() => onAlertTap(quiet), [quiet]);

  const rearm = useCallback(async () => {
    const t = live.current;
    if (!t || isDone(t, Date.now())) return false;
    const alertId = await setAlert(t);
    if (!alertId) return false;
    const current = live.current;
    if (current?.endAt !== t.endAt || seen.current === t.endAt) { void cancelAlert(alertId); return false; }
    void cancelAlert(current.alertId);
    put({ ...current, alertId });
    void askAlarm({ ...current, alertId });
    return true;
  }, [put, askAlarm]);

  // A timer outlives the app being closed: pick it up again on launch.
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (live.current) return;
      const t = reviveTimer(raw, Date.now(), DRINKS);
      if (!t) { void clearAlerts(); return; }
      put(t);
      void askAlarm(t);
      // Opening the app is an answer to an alert that has rung.
      if (AppState.currentState !== "background") quiet();
      // A force stop takes Android's alarms away without a word.
      if (Platform.OS === "android" && t.alertId) void rearm();
    }).catch(() => {});
  }, [put, quiet, rearm, askAlarm]);

  /** Nobody came back to it. Its alert has rung, and may still lie on the lock screen. */
  const forget = useCallback(() => {
    hush();
    void cancelAlert(live.current?.alertId);
    put(null);
  }, [hush, put]);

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
    // A pot nobody came back to is forgotten, everywhere: the next one must not open on its old timer.
    const old = setTimeout(forget, Math.max(0, timer.endAt + STALE - Date.now()) + 100);
    const sub = AppState.addEventListener("change", (s) => {
      // Locked or left while it was ringing, and nobody has touched it: the second alert takes over.
      // The system starts a sound again that it stopped itself, and does not ask us. At its end there is nothing left of it to hear.
      if (s === "background") { if (Platform.OS !== "web") { hush(); void chime.seekTo(chime.duration).catch(() => {}); } return; }
      if (s !== "active") return;
      if (Platform.OS !== "web" && !bell.current) { try { chime.pause(); } catch { /* the player is already gone */ } }
      if (!isFresh(timer, Date.now())) { forget(); return; }
      if (isDone(timer, Date.now()) && timer.alertId) { setNow(Date.now()); quiet(); return; }
      if (id !== undefined) tick();
      // The settings may have been changed while the phone was there.
      void askAlarm(timer);
      // Alerts may just have been switched on in the settings.
      if (!timer.alertId && !isDone(timer, Date.now())) void cannotRing().then((never) => { if (!never) void rearm(); });
    });
    return () => { clearInterval(id); clearTimeout(old); sub.remove(); };
  }, [timer, ring, quiet, hush, rearm, forget, askAlarm, chime]);

  // Its drink goes again from the top. That pot may still be on the flame, so its timer runs on, as one of an earlier try.
  useEffect(() => onStartOver((is) => {
    const t = live.current;
    if (t && is(t.drink)) put(asEarlier(t));
  }), [put]);

  /* ---------- Starting and stopping ---------- */
  const stop = useCallback(() => {
    hush();
    void cancelAlert(live.current?.alertId);
    put(null);
  }, [put, hush]);

  const start = useCallback((a: StartArgs) => {
    hush();
    void cancelAlert(live.current?.alertId);
    const { round = getRound(a.drink, getState().people), title = titleNow(a.drink, a.step) } = a;
    const t: RunningTimer = { drink: a.drink, step: a.step, total: a.seconds, endAt: Date.now() + a.seconds * 1000, alertId: null, round, title };
    put(t);
    touchStep();
    const warn = (text: string) => { warned.current = true; toast(text, { icon: "clock" }); };
    void setAlert(t).then(async (alertId) => {
      // Stopped, replaced or seen to while the permission prompt was open: these alerts must not fire.
      if (live.current?.endAt !== t.endAt || seen.current === t.endAt) { void cancelAlert(alertId); return; }
      // Coming back from the prompt can have set them already.
      if (alertId) { void cancelAlert(live.current.alertId); put({ ...live.current, alertId }); void askAlarm({ ...t, alertId }); }
      if (warned.current) return;
      const never = await cannotRing(), late = !never && await mayBeLate();
      if (warned.current || live.current?.endAt !== t.endAt) return;
      if (never) warn("This only rings while Coffee Ghor is open. Pantry has the setting.");
      else if (late) warn("If you lock the phone, this may ring late. Pantry has the setting.");
    });
  }, [put, hush, askAlarm]);

  const left = timer ? secondsLeft(timer, now) : 0, done = !!timer && isDone(timer, now);
  const value = useMemo<TimerValue>(() => ({
    timer, left, done, ringing, start, stop, quiet, rearm,
    forStep: (drink, step, round = 1) => (timer && timer.drink === drink && timer.step === step && (timer.round ?? 1) === round ? timer : null),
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
