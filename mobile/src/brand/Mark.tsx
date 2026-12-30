import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { palettes, usePalette } from "@/theme";
import { FIT, markFull, markMono, markSmall, steam as steamLine } from "./art.ts";

export type MarkVariant = "full" | "small" | "mono";

type Props = {
  /** Side of the square the pot fills edge to edge, in points. */
  size: number;
  /** Defaults to `small` up to 40pt and `full` above. */
  variant?: MarkVariant;
  /** Adds steam above the chimney. Ignored below 80pt, where it only looks like dirt, and on mono. */
  steam?: boolean;
  /** Draws it in the night colours, for a dark wall in either theme. */
  night?: boolean;
  /** Mono only. Defaults to `ink`. */
  color?: string;
  /** Names the mark for screen readers. Leave it out when the words are next to it, and it stays hidden. */
  label?: string;
};

/** The moka house. Outlined in coffee brown, so it can stand on any background, light or dark. */
export function Mark({ size, variant = size > 40 ? "full" : "small", steam = false, night = false, color, label }: Props) {
  const day = usePalette(), p = night ? palettes.dark : day;
  const steaming = steam && variant !== "mono" && size >= 80;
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
        {variant === "mono"
          ? <Path d={markMono} fill={color ?? p.ink} fillRule="evenodd" />
          : (variant === "small" ? markSmall : markFull).map((s, i) => <Path key={i} d={s.d} fill={p[s.fill]} />)}
        {steaming && <Path d={steamLine.d} stroke={p.crema} strokeWidth={steamLine.width} strokeLinecap="round" fill="none" />}
      </Svg>
    </View>
  );
}
