import type { Lang } from "@/core/index.ts";

/** The timer's own words. They follow the EN | BN switch, like the steps. Buttons and settings elsewhere stay English. */
export const timerWords = (lang: Lang) => (lang === "bn" ? {
  timer: "timer", ready: "Timer", left: "baki", of: (total: string) => `mot ${total}`, done: "Shesh", check: "Ekhon dekho", next: "Tarpor",
  start: "Start", stop: "Stop", again: "Abar", up: "Shomoy shesh", started: "Timer shuru", otherStopped: "Onno timer ta bondho hoyeche",
  off: "Pot namiyechi", offSays: "Pot namiyechi. Ei timer bondho hobe",
  forgot: "Pot ekhono chula te? Timer dao.", timePot: (m: number) => `${m} minute er pot timer shuru koro`, pot: (n: number, of: number) => `Brew ${n}/${of}`,
  skip: (milk: boolean) => (milk ? "Shorashori dudh e jao" : "Porer step e jao"),
} : {
  timer: "timer", ready: "Timer", left: "left", of: (total: string) => `of ${total}`, done: "Done", check: "Check it now", next: "Next",
  start: "Start", stop: "Stop", again: "Again", up: "Time is up", started: "Timer started", otherStopped: "The other timer has stopped",
  off: "I took it off", offSays: "I took the pot off. Stops that timer",
  forgot: "Pot still on the heat? Time it.", timePot: (m: number) => `Start the ${m} minute pot timer`, pot: (n: number, of: number) => `Brew ${n} of ${of}`,
  skip: (milk: boolean) => (milk ? "Skip to the milk" : "Skip to the next step"),
});

/** 252 as "4 minutes 12 seconds", for screen readers. Banglish keeps the English units, with no plural s. */
export function spoken(seconds: number, lang: Lang = "en"): string {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  const part = (n: number, word: string) => (n ? `${n} ${word}${n === 1 || lang === "bn" ? "" : "s"}` : "");
  return [part(m, "minute"), part(s, "second")].filter(Boolean).join(" ") || (lang === "bn" ? "0 second" : "0 seconds");
}

/** What a locked phone says. The drink and what to do come first, because a lock screen cuts the rest off. */
export function alertWords(drink: string, step: string | undefined, after: string | undefined, lang: Lang): { title: string; body: string } {
  const w = timerWords(lang);
  return {
    title: `${drink}: ${w.up.toLowerCase()}`,
    body: [step ? `${w.check}: ${step}.` : `${w.check}.`, after && `${w.next}: ${after}.`].filter(Boolean).join(" "),
  };
}
