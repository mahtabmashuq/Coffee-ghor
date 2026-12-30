import { View } from "react-native";

import type { Recipe } from "@/core/index.ts";
import { Cup, cupWidth } from "@/drinks";
import { radius, space, usePalette } from "@/theme";
import { Txt, useTextScale } from "@/ui";
import { wallFor } from "./Drinks";
import { Board } from "./Nook";
import { StatusLine } from "./StatusLine";
import type { Status } from "./words";

const CUP = 118;

/** The drink on its shelf, with what it is written on the wall beside it. Large text moves below the shelf. */
export function Hero({ recipe, status }: { recipe: Recipe; status: Status }) {
  const p = usePalette();
  const below = useTextScale() >= 1.4;
  const about = <Txt style={{ flex: below ? undefined : 1 }}>{recipe.desc}</Txt>;
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ backgroundColor: p.wall, borderTopLeftRadius: radius.group, borderTopRightRadius: radius.group, overflow: "hidden" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: below ? "center" : "flex-start", gap: space.md, paddingHorizontal: space.md }}>
          <View style={{ width: cupWidth(CUP), height: wallFor(recipe), alignSelf: "flex-end", justifyContent: "flex-end" }}><Cup recipe={recipe} rim={status.rim} size={CUP} /></View>
          {!below && about}
        </View>
        <Board />
      </View>
      {below && about}
      <StatusLine status={status} />
    </View>
  );
}
