import type { Lang } from "@/core/index.ts";

/** The timer's own words. They follow the EN | BN switch, like the steps. */
export const timerWords = (lang: Lang) => (lang === "bn" ? {
  timer: "timer", left: "baki", of: (total: string) => `mot ${total}`, done: "Shesh", check: "Ekhon dekho",
  start: "Start", stop: "Stop", again: "Abar", up: "Shomoy shesh",
} : {
  timer: "timer", left: "left", of: (total: string) => `of ${total}`, done: "Done", check: "Check it now",
  start: "Start", stop: "Stop", again: "Again", up: "Time is up",
});

/** 252 as "4 minutes 12 seconds", for screen readers. */
export function spoken(seconds: number): string {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  const part = (n: number, word: string) => (n ? `${n} ${word}${n === 1 ? "" : "s"}` : "");
  return [part(m, "minute"), part(s, "second")].filter(Boolean).join(" ") || "0 seconds";
}
