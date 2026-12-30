import { memo } from "react";
import { View } from "react-native";
import Svg, { G } from "react-native-svg";

import type { Recipe } from "@/core/index.ts";
import { usePalette } from "@/theme";
import { drinkOf, Extras, Liquid, Rim, rimColor, Top, VesselBack, VesselFront, type RimState } from "./vessel";

export type { RimState } from "./vessel";

/** Every cup is drawn in the same box, standing on its bottom edge, so real size differences survive on a shelf. */
export const CUP_BOX = { w: 104, h: 120 } as const;
export const cupWidth = (size: number): number => (size * CUP_BOX.w) / CUP_BOX.h;

type CupProps = {
  recipe: Recipe;
  rim: RimState;
  /** Height of the box in points. The box is a little narrower than it is high, see `cupWidth`. */
  size: number;
  /** How much of the drink is in the cup, 0 to 1. The ice, straw and topping come with a full one. */
  fill?: number;
};

/** A drink with its real layers. Decorative: say its name and rim state in words next to it. */
export const Cup = memo(function Cup({ recipe, rim, size, fill = 1 }: CupProps) {
  const c = usePalette(), d = drinkOf(recipe);
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={cupWidth(size)} height={size} viewBox={`${-CUP_BOX.w / 2} ${-CUP_BOX.h} ${CUP_BOX.w} ${CUP_BOX.h}`}>
        <G transform={`translate(${d.dx} 0)`}>
          <VesselBack d={d} c={c} />
          <Liquid d={d} fill={fill} />
          {fill >= 1 && <><Extras d={d} c={c} /><Top d={d} c={c} /></>}
          <VesselFront d={d} />
          <Rim d={d} color={rimColor(c, rim)} />
        </G>
      </Svg>
    </View>
  );
});
