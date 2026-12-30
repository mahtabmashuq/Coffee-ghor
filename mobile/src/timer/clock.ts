/** Timer arithmetic with no React in it, so it can be tested. A timer is an end time, never a tick count. */
export type RunningTimer = {
  drink: string;
  step: number;
  /** Total length in seconds. */
  total: number;
  /** Wall-clock end, ms since epoch. */
  endAt: number;
  alertId: string | null;
};

export const secondsLeft = (t: RunningTimer, now: number): number => Math.min(t.total, Math.max(0, Math.ceil((t.endAt - now) / 1000)));
export const progress = (t: RunningTimer, now: number): number => Math.min(1, Math.max(0, 1 - (t.endAt - now) / (t.total * 1000)));
export const isDone = (t: RunningTimer, now: number): boolean => now >= t.endAt;
/** A finished timer nobody came back to is old news after this long. */
export const STALE = 600_000;
export const isFresh = (t: RunningTimer | null, now: number): boolean => !!t && now - t.endAt <= STALE;
export const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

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
    return { drink: x.drink, step: step as number, total: total as number, endAt, alertId: typeof x.alertId === "string" ? x.alertId : null };
  } catch {
    return null;
  }
}
