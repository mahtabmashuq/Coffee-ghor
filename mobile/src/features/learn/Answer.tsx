import { View } from "react-native";

import { corner, radius, size, space, usePalette } from "@/theme";
import { Icon, Press, Txt, type ColorToken } from "@/ui";

export type AnswerState = "open" | "right" | "wrong" | "other";
const SAYS = { right: "Right answer", wrong: "Your answer" } as const;

/** One option. Right and wrong are told by an icon, words and colour together. */
export function Answer({ text, state, picked, onPress }: { text: string; state: AnswerState; picked: boolean; onPress: () => void }) {
  const p = usePalette();
  const marked = state === "right" || state === "wrong";
  const color: ColorToken = state === "right" ? "ok" : state === "wrong" ? "bad" : state === "other" ? "muted" : "ink";
  return (
    <Press
      onPress={onPress} disabled={state !== "open"} haptic="none" accessibilityRole="radio" aria-checked={picked}
      accessibilityLabel={marked ? `${text}, ${SAYS[state].toLowerCase()}` : text}
      style={{
        minHeight: size.button, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md,
        ...corner(radius.group), backgroundColor: state === "other" ? p.bg : p.surface,
      }}
    >
      <View style={{ flex: 1 }}>
        <Txt type={marked || state === "open" ? "strong" : "body"} color={color}>{text}</Txt>
        {marked && <Txt type="smallStrong" color={color}>{SAYS[state]}</Txt>}
      </View>
      {marked && <Icon name={state === "right" ? "check" : "x"} size={28} color={color} />}
    </Press>
  );
}
