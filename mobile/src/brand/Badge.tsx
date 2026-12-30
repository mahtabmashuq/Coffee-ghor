import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import type { BadgeId } from "@/core/index.ts";
import { palettes, usePalette, type Palette } from "@/theme";
import { BADGE_ART } from "./badgeArt.ts";

type Props = {
  id: BadgeId;
  /** True: painted enamel. False: an outline. Always print "Not yet" next to an outline. */
  earned: boolean;
  /** Made for 56pt and up. */
  size?: number;
  /** What an outline stands on, so the parts in front cover the parts behind. */
  ground?: keyof Palette;
  /** Names the badge for screen readers. Leave it out when its name is printed next to it. */
  label?: string;
};

export function Badge({ id, earned, size = 56, ground = "surface", label }: Props) {
  const p = usePalette();
  // Enamel paint is a real thing, like coffee: the same by day and night.
  const paint = palettes.light;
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
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {earned && <Circle cx={32} cy={32} r={32} fill={paint.tile} />}
        {BADGE_ART[id].map((s, i) => {
          if (!earned) {
            return s.facet ? null : (
              <Path key={i} d={s.d} fill={s.line ? "none" : p[ground]} stroke={p.rimOff} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            );
          }
          return s.line
            ? <Path key={i} d={s.d} fill="none" stroke={paint[s.line]} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
            : <Path key={i} d={s.d} fill={s.fill ? paint[s.fill] : "none"} />;
        })}
      </Svg>
    </View>
  );
}
