import { View } from "react-native";

import type { LastTime as Last } from "@/core/index.ts";
import { space } from "@/theme";
import { StarRow, Txt } from "@/ui";

/** How it was the last time, and what to do about it. */
export function LastTime({ last }: { last: Last }) {
  const words = last.detail ?? `${last.rating} out of 5`;
  return (
    <View accessible accessibilityLabel={`Last time: ${words}. ${last.text}`} style={{ gap: space.xs }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space.sm }}>
        <Txt type="strong">Last time</Txt>
        <StarRow value={last.rating} spoken={false} />
        {last.detail && <Txt type="small" color="muted">{last.detail}</Txt>}
      </View>
      <Txt color="muted">{last.text}</Txt>
    </View>
  );
}
