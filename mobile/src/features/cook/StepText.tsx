import { Text } from "react-native";

import { parseBold, type Segment } from "@/core/index.ts";
import { fonts, usePalette } from "@/theme";
import { Txt } from "@/ui";
import { keyPart, keySentence } from "./key";

/** What to do, in full. `strong`: the last bold words are the ones a pot burns without, so they are in the accent colour too. `points`: larger than usual, for a tablet that stands further away. */
export function StepText({ text, strong, points }: { text: string; strong: boolean; points?: number }) {
  const parts = parseBold(text);
  return <Txt type="step" style={points ? { fontSize: points, lineHeight: Math.round(points * 1.41) } : undefined}><Parts parts={parts} accent={strong ? keyPart(parts) : -1} /></Txt>;
}

/**
 * When to take the pot off, once more, where it is read without scrolling. Only for a screen that cannot show the whole step, and the whole
 * step is still under it. A screen reader reads it there.
 */
export function KeyLine({ text, narrow }: { text: string; narrow: boolean }) {
  const parts = keySentence(text);
  return <Txt type="step" maxFontSizeMultiplier={narrow ? 1.1 : 1.3}><Parts parts={parts} accent={keyPart(parts)} /></Txt>;
}

function Parts({ parts, accent }: { parts: Segment[]; accent: number }) {
  const p = usePalette();
  return parts.map((s, i) => (s.bold ? <Text key={i} style={{ fontFamily: fonts.bold, color: i === accent ? p.accent : undefined }}>{s.text}</Text> : s.text));
}
