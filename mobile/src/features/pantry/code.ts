import { LEVELS, defaults, exportCode, importCode, stats, type State } from "@/core/index.ts";

/** What is in a progress code, or why it can't be read. */
export type CodeCheck =
  | { ok: true; raw: string; drinks: number; about: string }
  | { ok: false; title: string; text: string };

const levelText = (S: State): string => { const s = stats(S); return `Level ${s.li + 1} of ${LEVELS.length}, ${s.level}`; };

export function checkCode(raw: string): CodeCheck {
  // Read into an empty kitchen, so the numbers are the code's own and not mixed with this phone's.
  const found = importCode(defaults(), raw);
  if (found) return { ok: true, raw, drinks: stats(found.state).cups, about: levelText(found.state) };
  return /CG1\./.test(raw.replace(/\s+/g, ""))
    ? { ok: false, title: "This code is not complete", text: "Part of it got lost on the way. Copy it again and send it in one message." }
    : { ok: false, title: "This is not a progress code", text: "A progress code starts with CG1. Copy it from Pantry in the other app, then paste it here." };
}

export const mine = (S: State): { code: string; drinks: number; about: string } => ({ code: exportCode(S), drinks: stats(S).cups, about: levelText(S) });
