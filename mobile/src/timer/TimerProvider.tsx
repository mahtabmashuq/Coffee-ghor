import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { usePathname } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";

import { RECIPES, recipeById, type DrinkId } from "@/core/index.ts";
import { feel } from "@/lib/feel";
import { toast } from "@/ui";
import { cancelAlert, mayBeLate, scheduleAlert } from "./alerts";
import { isDone, reviveTimer, secondsLeft, type RunningTimer } from "./clock";

const KEY = "coffee-ghor-timer";
const DRINKS = RECIPES.map((r) => r.id);

type StartArgs = { drink: string; step: number; seconds: number; title: string; body: string };
type TimerValue = {
  timer: RunningTimer | null;
  left: number;
  done: boolean;
  start: (a: StartArgs) => void;
  stop: () => void;
  /** Sets the running timer's alert again, after the phone began to allow exact alarms. False when there is none to set. */
  rearm: () => Promise<boolean>;
  /** The running timer, only if it belongs to this drink and step. */
  forStep: (drink: string, step: number) => RunningTimer | null;
};

const Ctx = createContext<TimerValue | null>(null);

export function TimerProvider({ children }: { children: ReactNode }) {
  const [timer, setTimer] = useState<RunningTimer | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const live = useRef<RunningTimer | null>(null);
  const path = usePathname();
  const here = useRef(path);
  useEffect(() => { here.current = path; }, [path]);
  const chime = useAudioPlayer(require("../../assets/sounds/timer_done.wav"));
  /** The words of the running timer's alert. Lost when the app closes. */
  const words = useRef<StartArgs | null>(null);
  const warned = useRef(false);

  // Without this an iPhone with its mute switch on would let the pot burn in silence. Music only gets quieter for the chime.
  useEffect(() => {
    if (Platform.OS === "ios") void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {});
  }, []);

  const put = useCallback((t: RunningTimer | null) => {
    live.current = t;
    setTimer(t);
    setNow(Date.now());
    void (t ? AsyncStorage.setItem(KEY, JSON.stringify(t)) : AsyncStorage.removeItem(KEY)).catch(() => {});
  }, []);

  // A timer outlives the app being closed: pick it up again on launch.
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (live.current) return;
      const t = reviveTimer(raw, Date.now(), DRINKS);
      if (t) put(t);
    }).catch(() => {});
  }, [put]);

  useEffect(() => {
    if (!timer || isDone(timer, Date.now())) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (!isDone(timer, t)) return;
      clearInterval(id);
      // If the phone was away, the notification has already rung. "inactive" is still on screen: iPhone says it while
      // Control Centre is open, and then no banner shows either.
      if (AppState.currentState === "background" || t - timer.endAt >= 3000) return;
      // A late alarm must not ring a second time for a pot that has been seen to.
      void cancelAlert(timer.alertId);
      feel.warn();
      void chime.seekTo(0).catch(() => {}).then(() => chime.play()).catch(() => {});
      // The steps show it themselves. Anywhere else the sound alone does not say which pot it is.
      if (!here.current.startsWith("/cook/")) toast(`Time is up. Check your ${recipeById(timer.drink as DrinkId).name}.`, { icon: "clock" });
    };
    const id = setInterval(tick, 250);
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") tick(); });
    return () => { clearInterval(id); sub.remove(); };
  }, [timer, chime]);

  const stop = useCallback(() => {
    void cancelAlert(live.current?.alertId);
    put(null);
  }, [put]);

  const start = useCallback((a: StartArgs) => {
    void cancelAlert(live.current?.alertId);
    const t: RunningTimer = { drink: a.drink, step: a.step, total: a.seconds, endAt: Date.now() + a.seconds * 1000, alertId: null };
    put(t);
    words.current = a;
    void scheduleAlert({ endAt: t.endAt, title: a.title, body: a.body, url: `/cook/${a.drink}` }).then((alertId) => {
      if (!alertId) return;
      // Stopped or replaced while the permission prompt was open: this alert must not fire.
      if (live.current?.endAt !== t.endAt) void cancelAlert(alertId);
      else {
        put({ ...t, alertId });
        if (!warned.current) void mayBeLate().then((late) => {
          if (!late || warned.current) return;
          warned.current = true;
          toast("If you lock the phone, this may ring late. Pantry has the setting.", { icon: "clock" });
        });
      }
    });
  }, [put]);

  const rearm = useCallback(async () => {
    const t = live.current, a = words.current;
    if (!t || !a || a.drink !== t.drink || a.step !== t.step || isDone(t, Date.now())) return false;
    const alertId = await scheduleAlert({ endAt: t.endAt, title: a.title, body: a.body, url: `/cook/${a.drink}` });
    if (!alertId) return false;
    const current = live.current;
    if (current?.endAt !== t.endAt) { void cancelAlert(alertId); return false; }
    void cancelAlert(current.alertId);
    put({ ...current, alertId });
    return true;
  }, [put]);

  const value = useMemo<TimerValue>(() => ({
    timer,
    left: timer ? secondsLeft(timer, now) : 0,
    done: !!timer && isDone(timer, now),
    start,
    stop,
    rearm,
    forStep: (drink, step) => (timer && timer.drink === drink && timer.step === step ? timer : null),
  }), [timer, now, start, stop, rearm]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTimer(): TimerValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTimer needs TimerProvider");
  return v;
}
