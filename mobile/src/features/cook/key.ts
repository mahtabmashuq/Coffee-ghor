import { parseBold, type Segment } from "../../core/index.ts";

/** Where the words begin that a pot burns without: the last bold part of the brew step. -1 when there are none. */
export const keyPart = (parts: readonly Segment[]): number => parts.findLastIndex((s) => s.bold);

/**
 * The whole sentence those words stand in: when to take the pot off, and that it must come off. Never the bold words alone,
 * or a pot that has just gone on the heat would be taken straight off again.
 */
export function keySentence(text: string): Segment[] {
  const parts = parseBold(text), at = keyPart(parts);
  if (at < 0) return [];
  const before = parts.slice(0, at).map((s) => s.text).join(""), after = parts.slice(at + 1).map((s) => s.text).join("");
  const lead = before.slice(before.lastIndexOf(". ") + 1).trimStart(), end = after.match(/^[^.]*\.?/)?.[0] ?? "";
  return [{ text: lead, bold: false }, parts[at], { text: end, bold: false }].filter((s) => s.text);
}
