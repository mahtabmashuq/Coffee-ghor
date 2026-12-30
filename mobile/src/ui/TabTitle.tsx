import type { ReactNode } from "react";
import { View } from "react-native";

import { size, space } from "@/theme";
import { Display } from "./Display";
import { Txt } from "./Txt";

/** The name of a tab, big, on its picture or on the page. First in the page, not in a bar. */
export function TabTitle({ children, note }: { /** Words, or the wordmark. */ children: ReactNode; /** One quiet line under it. */ note?: string }) {
  return (
    <View style={{ minHeight: size.touch, justifyContent: "center", paddingTop: space.xs }}>
      {typeof children === "string" ? <Display max={56}>{children}</Display> : children}
      {note && <TabNote>{note}</TabNote>}
    </View>
  );
}

/** One quiet line under the title. */
export function TabNote({ children }: { children: string }) {
  return <Txt color="muted" style={{ marginTop: space.hair }}>{children}</Txt>;
}
