import { View } from "react-native";

import type { LastTime as Last, Recipe, State } from "@/core/index.ts";
import { space } from "@/theme";
import { StarRow, Txt } from "@/ui";
import { lastWords } from "./words";

/** How it was the last time, and what to do about it. */
export function LastTime({ S, recipe, last }: { S: State; recipe: Recipe; last: Last }) {
  const text = lastWords(S, recipe, last);
  const words = last.detail ?? `${last.rating} out of 5`;
  return (
    <View accessible accessibilityLabel={`Last time: ${words}. ${text}`} style={{ gap: space.xs }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space.sm }}>
        <Txt type="strong">Last time</Txt>
        <StarRow value={last.rating} spoken={false} />
        {last.detail && <Txt type="small" color="muted">{last.detail}</Txt>}
      </View>
      <Txt color="muted">{text}</Txt>
    </View>
  );
}
