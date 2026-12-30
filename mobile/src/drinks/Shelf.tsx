import { Children, type ReactNode } from "react";
import { View } from "react-native";

import { radius, usePalette } from "@/theme";

/** Thickness of the shelf board in points. */
export const SHELF = 14;

type ShelfProps = {
  width: number;
  /** Height of the wall panel above the board. Give it the cup size plus some air. */
  height: number;
  /** One or two cups. Each stands on the board in the middle of its half. */
  children: ReactNode;
};

/** A red oxide shelf in front of a painted wall panel, with room for two. */
export function Shelf({ width, height, children }: ShelfProps) {
  const c = usePalette();
  const cups = Children.toArray(children).slice(0, 2);
  return (
    <View style={{ width, height: height + SHELF }}>
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, height, backgroundColor: c.wall, borderTopLeftRadius: radius.group, borderTopRightRadius: radius.group }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: SHELF, backgroundColor: c.counter }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, backgroundColor: c.counterEdge }} />
      <View style={{ flexDirection: "row", height }}>
        {[0, 1].map((i) => <View key={i} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end" }}>{cups[i]}</View>)}
      </View>
    </View>
  );
}
