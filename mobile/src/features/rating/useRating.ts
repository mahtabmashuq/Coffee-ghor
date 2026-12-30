import { useEffect, useRef, useState } from "react";

import { applyFix, draftIssue, draftNext, draftStar, newDraft, rateDrink, type AdviceItem, type CupRating, type IssueId, type LogEntry, type RatingDraft } from "@/core/index.ts";
import { act, actRewarded } from "@/store/store";
import { toast } from "@/ui";

/** Ratings that were closed half way, by log entry. Nothing is saved until the last cup, so nobody has to start over. */
const open = new Map<number, RatingDraft>();

export type Rating = {
  draft: RatingDraft;
  star: (stars: number) => void;
  issue: (id: IssueId) => void;
  /** Keeps this person's cup and moves on, or saves after the last one. */
  next: () => void;
  /** Saves the cups so far, when the others are not going to rate. */
  finish: () => void;
  fix: (a: AdviceItem) => void;
  /** Just moved on: the footer has new buttons under the same finger, so a tap now is the second half of a double tap. */
  justMoved: () => boolean;
};

export function useRating(entry: LogEntry): Rating {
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
    actRewarded((S) => rateDrink(S, d.t, cups));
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
      toast(`Pass the phone to person ${d.done.length + 1}`, { icon: "users" });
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
