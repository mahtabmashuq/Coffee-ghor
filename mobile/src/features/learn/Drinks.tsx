import { View } from "react-native";

import type { LogEntry } from "@/core/index.ts";
import { CupTile } from "@/features/pantry/Crop";
import { openPage } from "@/lib/nav";
import { useLook } from "@/look";
import { size, space } from "@/theme";
import { Group, Icon, Press, Txt, useTextScale } from "@/ui";
import { drinkName, drinkNote } from "./words.ts";

/** Drinks you made, each opening its own rating. */
export function Drinks({ title, note, entries }: { title: string; note?: string; entries: LogEntry[] }) {
  return (
    <Group title={title} note={note}>
      {entries.map((x) => <Made key={x.t} x={x} />)}
    </Group>
  );
}

function Made({ x }: { x: LogEntry }) {
  const large = useTextScale() >= 1.5, arch = useLook().shelf === "arch";
  const name = drinkName(x), when = drinkNote(x), cups = x.ratings?.length ?? 0;
  // Said only when some cups were rated and some were not.
  const said = cups > 1 && cups !== x.n ? `${when} · ${cups} ratings` : when;
  // Of equal height in both looks, so the lists are equally long.
  return (
    <Press
      onPress={() => openPage({ pathname: "/rate/[t]", params: { t: String(x.t) } })} feedback="row" haptic="none"
      accessibilityLabel={`${name}, ${said}, ${x.rating ? `${x.rating.toFixed(1)} out of 5 stars` : "not rated yet"}`}
      accessibilityHint={x.rating ? "Opens the rating" : "Rate this drink"}
      style={{ minHeight: size.row, flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.sm }}
    >
      {!large && <CupTile drink={x.d} width={arch ? 46 : size.photo} />}
      <View style={{ flex: 1, flexDirection: large ? "column" : "row", alignItems: large ? "flex-start" : "center", gap: large ? space.xs : space.md }}>
        <View style={{ flex: large ? undefined : 1, gap: space.hair }}>
          <Txt type="row">{name}</Txt>
          <Txt type="small" color="muted">{said}</Txt>
        </View>
        {x.rating ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
            <Txt type="section" heading={false}>{x.rating.toFixed(1)}</Txt>
            <Icon name="star" size={20} fill="reward" color="reward" />
          </View>
        ) : <Txt type="strong" color="accent">Rate</Txt>}
      </View>
    </Press>
  );
}
