import { useEffect, useRef } from "react";
import { AccessibilityInfo } from "react-native";

import type { Lang } from "@/core/index.ts";
import type { RunningTimer } from "@/timer/clock";
import { spoken, timerWords } from "./words";

const say = (text: string) => AccessibilityInfo.announceForAccessibility(text);

/** Tells screen readers about the timer when it matters: started, one minute left, ten seconds left, time is up. */
export function useTimerVoice(timer: RunningTimer | null, left: number, done: boolean, title: string | null, lang: Lang): void {
  const last = useRef<{ endAt: number; left: number } | null>(null);
  useEffect(() => {
    if (!timer) { last.current = null; return; }
    const before = last.current, w = timerWords(lang);
    last.current = { endAt: timer.endAt, left };
    if (before?.endAt !== timer.endAt) {
      if (left >= timer.total - 1) say(`${w.started}. ${spoken(timer.total, lang)}.`);
      return;
    }
    if (done) { if (before.left > 0) say([w.up, title].filter(Boolean).join(". ")); return; }
    // A mark close to the start would only repeat what was just said.
    for (const mark of [60, 10]) if (before.left > mark && left <= mark && timer.total >= mark * 2) say(`${spoken(mark, lang)} ${w.left}`);
  }, [timer, left, done, title, lang]);
}
