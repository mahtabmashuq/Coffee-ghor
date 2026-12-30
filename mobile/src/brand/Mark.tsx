import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { usePalette } from "@/theme";
import { useTone, type ColorToken } from "@/ui/tone";
import { FIT, markDoor, markMono, steam as steamLine } from "./art.ts";

type Props = {
  /** Side of the square the pot fills edge to edge, in points. */
  size: number;
  /** Steam above the chimney. Ignored below 80pt, where it only looks like dirt. */
  steam?: boolean;
  /** Defaults to `ink`, which is cream on a picture. */
  color?: ColorToken;
  /** False puts the light out: an open doorway. */
  lit?: boolean;
  /** Names the mark for screen readers. Leave it out when the words are next to it, and it stays hidden. */
  label?: string;
};

/** The moka house: one colour, and the light on behind the door. */
export function Mark({ size, steam = false, color = "ink", lit = true, label }: Props) {
  const p = usePalette(), ink = p[useTone(color)];
  const steaming = steam && size >= 80;
  return (
    <View
      style={{ width: size, height: size }}
      accessible={!!label}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      aria-hidden={!label}
    >
      <Svg width={size} height={size} viewBox={steaming ? FIT.steam : FIT.pot}>
        <Path d={markMono} fill={ink} fillRule="evenodd" />
        {lit && <Path d={markDoor} fill={p.lit} />}
        {steaming && <Path d={steamLine.d} stroke={ink} strokeWidth={steamLine.width} strokeLinecap="round" fill="none" />}
      </Svg>
    </View>
  );
}
