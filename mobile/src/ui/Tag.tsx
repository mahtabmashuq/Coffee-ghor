import { View, type StyleProp, type ViewStyle } from "react-native";

import { corner, radius, space, usePalette } from "@/theme";
import { Txt } from "./Txt";

/** XP, and nothing else: <Tag>+25 XP</Tag>. */
export function Tag({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <View style={[{ alignSelf: "flex-start", ...corner(radius.tag), backgroundColor: p.reward, paddingHorizontal: space.sm, paddingVertical: space.hair }, style]}>
      <Txt type="smallStrong" color="onReward" tabular>{children}</Txt>
    </View>
  );
}
