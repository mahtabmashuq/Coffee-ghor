import { View } from "react-native";

import { space } from "@/theme";
import { Txt } from "@/ui";

/** Things to do in order, away from this screen. */
export function Steps({ items }: { items: string[] }) {
  return (
    <View style={{ gap: space.sm }}>
      {items.map((text, i) => (
        <View key={text} accessible accessibilityLabel={`${i + 1}. ${text}`} style={{ flexDirection: "row", gap: space.sm }}>
          <Txt type="strong" tabular>{`${i + 1}.`}</Txt>
          <Txt style={{ flex: 1 }}>{text}</Txt>
        </View>
      ))}
    </View>
  );
}
