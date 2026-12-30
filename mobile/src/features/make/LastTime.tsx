import { View } from "react-native";

import type { LastTime as Last } from "@/core/index.ts";
import { space } from "@/theme";
import { Group, GroupItem, Icon, Txt } from "@/ui";

export function LastTime({ last }: { last: Last }) {
  const stars = Math.round(last.rating);
  const words = last.detail ?? `${last.rating} out of 5`;
  return (
    <Group>
      <GroupItem>
        <View accessible accessibilityLabel={`Last time: ${last.detail ?? words}. ${last.text}`} style={{ gap: space.xs }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space.sm }}>
            <Txt type="strong">Last time</Txt>
            <View style={{ flexDirection: "row" }}>
              {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={20} color={n <= stars ? "ink" : "muted"} fill={n <= stars ? "reward" : undefined} />)}
            </View>
            <Txt type="small" color="muted">{words}</Txt>
          </View>
          <Txt>{last.text}</Txt>
        </View>
      </GroupItem>
    </Group>
  );
}
