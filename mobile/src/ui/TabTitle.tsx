import type { ReactNode } from "react";
import { View } from "react-native";

import { space } from "@/theme";
import { NATIVE_BAR } from "./nativeHeader";
import { Txt } from "./Txt";

/** The name of a tab, for Screen's `header`. It stays put while the page moves. On iPhone the system's bar says it instead. */
export function TabTitle({ children }: { /** Words, or the wordmark. */ children: ReactNode }) {
  return (
    <View style={{ minHeight: 56, justifyContent: "center" }}>
      {typeof children === "string" ? <Txt type="title" heading>{children}</Txt> : children}
    </View>
  );
}

/** One quiet line under the title, first in the page on every platform. */
export function TabNote({ children }: { children: string }) {
  return <Txt color="muted" style={{ marginTop: NATIVE_BAR ? 0 : -space.sm }}>{children}</Txt>;
}
