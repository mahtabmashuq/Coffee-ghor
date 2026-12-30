import { View } from "react-native";

import type { Move, MoveAction } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { Paint } from "@/look/Paint";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Display, Icon, Press, Tag, Txt, useTextScale } from "@/ui";

function go(a: MoveAction) {
  if (a.type === "rate") openPage({ pathname: "/rate/[t]", params: { t: String(a.t) } });
  else if (a.type === "lesson") openPage({ pathname: "/learn/[cat]", params: { cat: a.cat, lesson: a.lesson } });
  else if (a.type === "quiz") openPage({ pathname: "/learn/[cat]", params: { cat: a.cat } });
  // The page picks the drink itself, at the first change. Picking it here would lose your place in a recipe that is part way.
  else openPage({ pathname: "/drink/[id]", params: { id: a.drink } });
}

/** The one thing most worth doing now, big, with the round button Home has. All of it can be pressed. */
export function NextMove({ move }: { move: Move }) {
  const p = usePalette(), large = useTextScale() >= 1.5;
  const button = (
    <View style={{ width: size.button, height: size.button, ...corner(radius.button), overflow: "hidden", backgroundColor: p.primary, alignItems: "center", justifyContent: "center" }}>
      <Paint radius={radius.button} />
      <Icon name="next" size={28} color="onPrimary" />
    </View>
  );
  return (
    <Press onPress={() => go(move.action)} feedback="give" haptic="none" accessibilityLabel={`${move.txt}, plus ${move.xp} XP. Your next move`} style={{ flexDirection: large ? "column" : "row", alignItems: large ? "flex-start" : "center", gap: space.lg }}>
      <View style={{ flex: large ? undefined : 1, alignSelf: large ? "stretch" : undefined, gap: space.xs }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.sm }}>
          <Txt color="muted">Your next move</Txt>
          <Tag>{`+${move.xp} XP`}</Tag>
        </View>
        <Display max={36} min={28} lines={3} heading={false}>{move.txt}</Display>
      </View>
      {button}
    </Press>
  );
}
