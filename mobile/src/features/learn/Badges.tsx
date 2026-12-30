import { useState } from "react";
import { View } from "react-native";

import { Badge } from "@/brand/Badge";
import { BADGES, type BadgeId } from "@/core/index.ts";
import { space } from "@/theme";
import { Group, GroupItem, Icon, Txt, useTextScale } from "@/ui";

/** `fresh`: earned since Learn was last opened. */
export function Badges({ got, fresh }: { got: BadgeId[]; fresh: BadgeId[] }) {
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const columns = Math.min(4, Math.max(1, Math.floor((width + space.md) / (92 * scale + space.md))));
  const cell = Math.floor((width - space.md * (columns - 1)) / columns);
  const names = BADGES.filter((b) => fresh.includes(b.id)).map((b) => b.name);
  return (
    <Group title="Badges" note={`${got.length} of ${BADGES.length} earned.${names.length ? ` New: ${names.join(", ")}.` : ""}`}>
      <GroupItem>
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.md, rowGap: space.xl }}>
          {width > 0 && BADGES.map((b) => {
            const has = got.includes(b.id), status = fresh.includes(b.id) ? "New" : has ? "Earned" : "Not yet";
            // One column, at the largest text: the picture goes beside the words.
            const beside = columns === 1;
            return (
              <View key={b.id} accessible accessibilityLabel={`${b.name}. ${b.desc}. ${status}`} style={{ width: cell, flexDirection: beside ? "row" : "column", alignItems: "center", gap: beside ? space.lg : space.xs }}>
                <Badge id={b.id} earned={has} size={72} />
                <View style={beside ? { flex: 1 } : { alignItems: "center" }}>
                  <Txt type="smallStrong" align={beside ? "left" : "center"}>{b.name}</Txt>
                  <Txt type="small" color="muted" align={beside ? "left" : "center"}>{b.desc}</Txt>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: space.hair, paddingTop: space.hair }}>
                    {has && <Icon name="check" size={16} color={status === "New" ? "primary" : "ok"} />}
                    <Txt type="smallStrong" color={status === "New" ? "primary" : has ? "ok" : "muted"}>{status}</Txt>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </GroupItem>
    </Group>
  );
}
