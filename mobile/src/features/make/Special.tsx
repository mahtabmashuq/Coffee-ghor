import { View, useWindowDimensions } from "react-native";

import { SPECIAL_XP, special, type State } from "@/core/index.ts";
import { corner, radius, space, usePalette } from "@/theme";
import { Icon, Press, Tag, Txt, useTextScale } from "@/ui";
import { Nook } from "./Nook";
import { openPage } from "@/lib/nav";
import { StatusLine } from "./StatusLine";
import { drinkStatus, statusText } from "./words";

export function Special({ S, now }: { S: State; now: number }) {
  const p = usePalette();
  // A narrow phone with larger text: the cup makes room for "Butterscotch", the longest word in a name.
  const { width } = useWindowDimensions(), small = useTextScale() > 1.1 && width < 360;
  const sp = special(S, now);
  if (!sp) return null;
  const { r, done } = sp, status = drinkStatus(S, r);
  return (
    <Press
      onPress={() => openPage(`/drink/${r.id}`)} haptic="none"
      accessibilityLabel={`Today's Special: ${r.name}. ${statusText(status)}. ${done ? "Done for today, a new one tomorrow" : `Make it today for ${SPECIAL_XP} extra XP`}`}
      style={{ flexDirection: "row", alignItems: "center", backgroundColor: p.surface, ...corner(radius.group), overflow: "hidden" }}
    >
      <Nook recipe={r} rim={status.rim} size={small ? 68 : 108} width={small ? 64 : 112} />
      <View style={{ flex: 1, paddingHorizontal: small ? space.md : space.lg, paddingVertical: space.md, gap: space.xs }}>
        <Txt type="small" color="muted">Today's Special</Txt>
        <Txt type="section" heading={false}>{r.name}</Txt>
        {done ? (
          <>
            <StatusLine status={{ ...status, ready: null }} />
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.xs }}>
              <Icon name="check" size={20} color="ok" />
              <Txt type="smallStrong" color="ok" style={{ flexShrink: 1 }}>Done until tomorrow</Txt>
            </View>
          </>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.sm }}>
            <Tag>{`+${SPECIAL_XP} XP`}</Tag>
            <StatusLine status={{ ...status, ready: null }} />
          </View>
        )}
      </View>
    </Press>
  );
}
