import { View } from "react-native";

import type { Move, MoveAction } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { space } from "@/theme";
import { Button, Tag, Txt } from "@/ui";

function go(a: MoveAction) {
  if (a.type === "rate") openPage({ pathname: "/rate/[t]", params: { t: String(a.t) } });
  else if (a.type === "lesson") openPage({ pathname: "/learn/[cat]", params: { cat: a.cat, lesson: a.lesson } });
  else if (a.type === "quiz") openPage({ pathname: "/learn/[cat]", params: { cat: a.cat } });
  // The page picks the drink itself, at the first change. Picking it here would lose your place in a recipe that is part way.
  else openPage({ pathname: "/drink/[id]", params: { id: a.drink } });
}

/** The one thing most worth doing now. */
export function NextMove({ move }: { move: Move }) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
        <Txt type="section">Your next move</Txt>
        <Tag style={{ alignSelf: "center" }}>{`+${move.xp} XP`}</Tag>
      </View>
      <Button label={move.txt} iconAfter="next" onPress={() => go(move.action)} accessibilityLabel={`${move.txt}, plus ${move.xp} XP`} />
    </View>
  );
}
