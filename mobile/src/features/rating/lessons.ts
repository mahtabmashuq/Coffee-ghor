import { CATS, type CatId, type IssueId } from "@/core/index.ts";

/** The lesson that is about what went wrong. Too sweet and not sweet enough need no lesson. */
const LESSON: Partial<Record<IssueId, [CatId, string]>> = {
  bitter: ["moka", "m3"], burnt: ["moka", "m3"], sour: ["beans", "b2"], weak: ["moka", "m2"], foam: ["milk", "k1"], icy: ["drinks", "d5"],
};
export function lessonFor(issue: IssueId, instant: boolean): { cat: CatId; id: string; title: string } | null {
  // The moka lessons and hot milk have nothing to say about whipped instant coffee.
  const [cat, id] = instant ? [] : LESSON[issue] ?? [];
  const title = CATS.find((c) => c.id === cat)?.lessons.find((l) => l.id === id)?.t;
  return cat && id && title ? { cat, id, title } : null;
}
