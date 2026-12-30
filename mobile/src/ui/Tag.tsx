import { View, type StyleProp, type ViewStyle } from "react-native";

import { radius, space, usePalette } from "@/theme";
import { Txt } from "./Txt";

/** XP, and nothing else: <Tag>+25 XP</Tag>. */
export function Tag({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <View style={[{ alignSelf: "flex-start", borderRadius: radius.tag, backgroundColor: p.reward, paddingHorizontal: space.sm, paddingVertical: 2 }, style]}>
      <Txt type="smallStrong" color="onReward" tabular>{children}</Txt>
    </View>
  );
}
