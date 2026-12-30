import { Text, View } from "react-native";

import { space, usePalette } from "@/theme";
import { Icon, Txt } from "@/ui";
import type { Status } from "./words";

/** The rim and the pantry, in words. */
export function StatusLine({ status, center }: { status: Status; center?: boolean }) {
  const p = usePalette();
  const { history, ready, rim } = status;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: center ? "center" : "flex-start", gap: space.xs }}>
      {rim === "five" && <Icon name="star" size={16} fill="reward" />}
      <Txt type="smallStrong" align={center ? "center" : "left"} style={{ flexShrink: 1 }}>
        {history}
        {ready && <>, <Text style={{ color: p[ready.ok ? "ok" : "warn"] }}>{ready.text}</Text></>}
      </Txt>
    </View>
  );
}
