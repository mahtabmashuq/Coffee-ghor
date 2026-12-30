import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";

import { applyFix, draftIssue, draftNext, draftStar, newDraft, rateDrink, type AdviceItem, type CupRating, type IssueId, type LogEntry, type RatingDraft } from "@/core/index.ts";
import { act, actRewarded, getState } from "@/store/store";

/** Ratings that were closed half way, by log entry. Nothing is saved until the last cup, so nobody has to start over. */
const open = new Map<number, RatingDraft>();

export type Rating = {
  draft: RatingDraft;
  star: (stars: number) => void;
  issue: (id: IssueId) => void;
  /** Keeps this person's cup and moves on, or saves after the last one. */
  next: () => void;
  /** Saves this cup alone: whoever has the phone answers, and the guests are left in peace. */
  mine: () => void;
  /** Saves the cups so far, when the others are not going to rate. */
  finish: () => void;
  fix: (a: AdviceItem) => void;
  /** Just moved on: the footer has new buttons under the same finger, so a tap now is the second half of a double tap. */
  justMoved: () => boolean;
};

/** `shown`: the page itself says what the rating earned, so no toast has to. A level or a badge still gets its card. */
export function useRating(entry: LogEntry, { shown = false }: { shown?: boolean } = {}): Rating {
  const [draft, setDraft] = useState<RatingDraft>(() => (entry.rating ? undefined : open.get(entry.t)) ?? newDraft(entry));
  // The newest draft, for a second tap in the same frame.
  const now = useRef(draft);
  const moved = useRef(0);
  // The page itself opens under the finger that pressed Finish.
  useEffect(() => { moved.current = Date.now(); }, []);
  const justMoved = () => Date.now() - moved.current < 600;
  const put = (d: RatingDraft) => {
    now.current = d;
    if (d.saved) open.delete(d.t); else open.set(d.t, d);
    setDraft(d);
  };
  const save = (d: RatingDraft, cups: CupRating[]) => {
    if (d.saved || !cups.length) return;
    moved.current = Date.now();
    put({ ...d, saved: true });
    const res = rateDrink(getState(), d.t, cups);
    actRewarded(() => res, { quiet: shown && !res.reward.up && !res.reward.badges.length });
  };
  return {
    draft,
    star: (stars) => put(draftStar(now.current, stars)),
    issue: (id) => put(draftIssue(now.current, id)),
    next: () => {
      const before = now.current, { draft: d, complete } = draftNext(before);
      if (d === before) return;
      if (complete) { save(d, d.done); return; }
      moved.current = Date.now();
      put(d);
      AccessibilityInfo.announceForAccessibility(`Pass the phone. Person ${d.done.length + 1} of ${d.n}: how was your cup?`);
    },
    mine: () => {
      const { draft: d } = draftNext(now.current);
      if (!justMoved()) save(d, d.done);
    },
    finish: () => { if (!justMoved()) save(now.current, now.current.done); },
    fix: (a) => {
      if (!a.fix || now.current.applied.includes(a.issue)) return;
      const fix = a.fix;
      act((S) => applyFix(S, fix));
      put({ ...now.current, applied: [...now.current.applied, a.issue] });
    },
    justMoved,
  };
}
