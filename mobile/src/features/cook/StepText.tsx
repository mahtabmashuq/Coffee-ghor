import { parseBold } from "@/core/index.ts";
import { fonts, usePalette } from "@/theme";
import { Txt } from "@/ui";
import { Text } from "react-native";

/** What to do, in full. `strong`: the last bold words are the ones a pot burns without, so they are in the accent colour too. */
export function StepText({ text, strong }: { text: string; strong: boolean }) {
  const p = usePalette();
  const parts = parseBold(text), key = strong ? parts.findLastIndex((s) => s.bold) : -1;
  return (
    <Txt type="step">
      {parts.map((s, i) => (s.bold ? <Text key={i} style={{ fontFamily: fonts.bold, color: i === key ? p.accent : undefined }}>{s.text}</Text> : s.text))}
    </Txt>
  );
}
