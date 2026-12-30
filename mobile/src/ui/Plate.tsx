import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { space } from "@/theme";
import { Bar, type Amount } from "./Bar";

export type { Amount };
export type PlateProps = {
  children: ReactNode;
  /** How much of the line is filled, 0 to 1. */
  progress: Amount;
  /** The newest part of it, which glows. Take it to 0 to let it settle. */
  earned?: Amount;
  /** Layout of the words. */
  style?: StyleProp<ViewStyle>;
};

/**
 * Words with the line that draws their number under them: the timer, or XP. There is no plate any more, only the page.
 * The children must say the number. New screens put <Figure> and <Bar> where they want them instead.
 */
export function Plate({ children, progress, earned, style }: PlateProps) {
  return (
    <View style={{ gap: space.md }}>
      <View style={style}>{children}</View>
      <Bar progress={progress} earned={earned} />
    </View>
  );
}
