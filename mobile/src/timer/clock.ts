/** Timer arithmetic with no React in it, so it can be tested. A timer is an end time, never a tick count. */
export type RunningTimer = {
  drink: string;
  step: number;
  /** Total length in seconds. */
  total: number;
  /** Wall-clock end, ms since epoch. */
  endAt: number;
  alertId: string | null;
  /** Which pot it is about, for a drink that needs more than one. Missing means the first, EARLIER one from before the drink was started over. */
  round?: number;
  /** The step's title when it started, in both languages. The kitchen and the other choices can change while it runs. */
  title?: { en: string; bn: string };
};

/**
 * The pot of an earlier try. It may still be on the flame, so its timer runs on, but no step of the new try is its own.
 * Every pot of the new try comes after it, so its row can say "I took it off".
 */
export const EARLIER = 0;
export const asEarlier = (t: RunningTimer): RunningTimer => (t.round === EARLIER ? t : { ...t, round: EARLIER });

export const secondsLeft = (t: RunningTimer, now: number): number => Math.min(t.total, Math.max(0, Math.ceil((t.endAt - now) / 1000)));
export const progress = (t: RunningTimer, now: number): number => Math.min(1, Math.max(0, 1 - (t.endAt - now) / (t.total * 1000)));
export const isDone = (t: RunningTimer, now: number): boolean => now >= t.endAt;
/** A finished timer nobody came back to is old news after this long. */
export const STALE = 600_000;
export const isFresh = (t: RunningTimer | null, now: number): boolean => !!t && now - t.endAt <= STALE;
export const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const isWords = (x: unknown): x is string => typeof x === "string" && x.length > 0 && x.length <= 200;

/** A saved timer is untrusted: rebuild it or drop it. */
export function reviveTimer(raw: string | null, now: number, drinks: readonly string[]): RunningTimer | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(raw) as Partial<Record<keyof RunningTimer, unknown>> | null;
    if (!x || typeof x.drink !== "string" || !drinks.includes(x.drink)) return null;
    const { step, total, endAt } = x;
    if (!Number.isInteger(step) || !Number.isInteger(total) || typeof endAt !== "number" || !Number.isFinite(endAt)) return null;
    if ((step as number) < 0 || (step as number) > 60 || (total as number) < 1 || (total as number) > 7200) return null;
    if (now - endAt > STALE || endAt - now > (total as number) * 1000) return null;
    const t: RunningTimer = { drink: x.drink, step: step as number, total: total as number, endAt, alertId: typeof x.alertId === "string" ? x.alertId : null };
    if (Number.isInteger(x.round) && (x.round as number) >= EARLIER && (x.round as number) <= 20) t.round = x.round as number;
    const { en, bn } = (x.title ?? {}) as Record<"en" | "bn", unknown>;
    if (isWords(en) && isWords(bn)) t.title = { en, bn };
    return t;
  } catch {
    return null;
  }
}
