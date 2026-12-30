import { useState } from "react";
import { View, useWindowDimensions } from "react-native";

import { RECIPES, type Recipe, type State } from "@/core/index.ts";
import { Cup, Shelf, SHELF } from "@/drinks";
import { corner, hairline, radius, size, space, usePalette } from "@/theme";
import { Press, Txt, useTextScale } from "@/ui";
import { Nook } from "./Nook";
import { openPage } from "@/lib/nav";
import { StatusLine } from "./StatusLine";
import { SHELF_LINE, drinkStatus, statusText, type Status } from "./words";

export type Kind = "hot" | "cold" | "frappes";
export const kindOf = (r: Recipe): Kind => (r.frappe ? "frappes" : r.milkMode === "cold" ? "cold" : "hot");

const CUP = 118, SHELF_GAP = space.lg;
/** Mugs are shorter than glasses with a straw, so a hot shelf needs less wall. */
export const wallFor = (r: Recipe): number => (kindOf(r) === "hot" ? 112 : 132);
type Item = { r: Recipe; status: Status };
const said = ({ r, status }: Item): string => `${r.name}. ${SHELF_LINE[r.id]}. ${statusText(status)}`;

export function Drinks({ S, kind }: { S: State; kind: Kind }) {
  const window = useWindowDimensions();
  const [width, setWidth] = useState(Math.min(size.maxWidth, window.width) - size.gutter * 2);
  const items = RECIPES.filter((r) => kindOf(r) === kind).map((r) => ({ r, status: drinkStatus(S, r) }));
  if (useTextScale() >= 1.4) return <DrinkList items={items} width={width} />;

  // Two to a shelf always. A tablet has room for two shelves side by side.
  const across = width >= 560 ? 2 : 1;
  const shelf = Math.floor((width - SHELF_GAP * (across - 1)) / across);
  const wall = wallFor(items[0].r);
  const pairs = items.flatMap((_, i) => (i % 2 ? [] : [items.slice(i, i + 2)]));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: SHELF_GAP, rowGap: space.xl }}>
      {pairs.map((pair) => (
        <View key={pair[0].r.id} style={{ width: shelf }}>
          <View style={{ position: "absolute", left: 0, top: 0 }}><Shelf width={shelf} height={wall}>{null}</Shelf></View>
          <View style={{ flexDirection: "row" }}>
            {pair.map((x) => (
              <Press key={x.r.id} onPress={() => openPage(`/drink/${x.r.id}`)} feedback="give" haptic="none" accessibilityLabel={said(x)} style={{ width: shelf / 2 }}>
                <View style={{ height: wall, alignItems: "center", justifyContent: "flex-end" }}><Cup recipe={x.r} rim={x.status.rim} size={CUP} /></View>
                <View style={{ paddingTop: SHELF + space.sm, paddingHorizontal: space.xs, gap: space.hair }}>
                  <Txt type="strong" align="center">{x.r.name}</Txt>
                  <Txt type="small" color="muted" align="center">{SHELF_LINE[x.r.id]}</Txt>
                  <StatusLine status={x.status} center />
                </View>
              </Press>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

/** Large text: one drink to a row, and the words get the width. Not a Group, because its line would cut across the wall. */
function DrinkList({ items, width }: { items: Item[]; width: number }) {
  const p = usePalette();
  const small = width < 330;
  return (
    <View style={{ backgroundColor: p.surface, ...corner(radius.group), overflow: "hidden" }}>
      {items.map((x, i) => (
        <Press
          key={x.r.id} onPress={() => openPage(`/drink/${x.r.id}`)} feedback="row" haptic="none" accessibilityLabel={said(x)}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <Nook recipe={x.r} rim={x.status.rim} size={small ? 68 : 96} width={small ? 64 : 92} />
          <View style={{ flex: 1, alignSelf: "stretch", justifyContent: "center", padding: small ? space.sm : space.md, gap: space.xs, borderTopWidth: i ? hairline : 0, borderTopColor: p.hair }}>
            <Txt type="strong">{x.r.name}</Txt>
            <Txt type="small" color="muted">{SHELF_LINE[x.r.id]}</Txt>
            <StatusLine status={x.status} />
          </View>
        </Press>
      ))}
    </View>
  );
}
