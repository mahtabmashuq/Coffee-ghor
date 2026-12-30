import { Platform, View } from "react-native";

import { Arrive, type ArriveProps } from "@/ui";

/** Arrive, except in a browser: there Reanimated takes an element with its own starting values out of the page a second later, and what follows slides up over it. */
export function Enter({ id, way, first, ...rest }: ArriveProps) {
  return Platform.OS === "web" ? <View key={id} {...rest} /> : <Arrive id={id} way={way} first={first} {...rest} />;
}
