import type { StyleProp, TextStyle } from "react-native";

import { Txt } from "./Txt";

/** XP, and nothing else, in the look's own warm colour: <Tag>+25 XP</Tag>. */
export function Tag({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return <Txt type="strong" color="accent" tabular style={style}>{children}</Txt>;
}
