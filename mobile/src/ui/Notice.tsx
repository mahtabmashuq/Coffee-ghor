import type { ReactNode } from "react";
import { View } from "react-native";

import { parseBold } from "@/core/index.ts";
import { space } from "@/theme";
import { Icon, type ColorToken } from "./Icon";
import { RichText, Txt } from "./Txt";

export type NoticeProps = {
  /** Matches SetupNote.kind in core. */
  kind: "bad" | "warn" | "tip";
  title: string;
  /** Can hold **bold**. */
  text?: string;
  /** A button that fixes it. */
  children?: ReactNode;
};

const COLOR = { bad: "bad", warn: "warn", tip: "accent" } as const satisfies Record<NoticeProps["kind"], ColorToken>;

/** Something to know, on the page like everything else: a coloured sign, a bold line, and the words. */
export function Notice({ kind, title, text, children }: NoticeProps) {
  return (
    <View accessibilityRole={kind === "bad" ? "alert" : undefined} style={{ flexDirection: "row", gap: space.md, paddingVertical: space.xs }}>
      <Icon name={kind} color={COLOR[kind]} />
      <View style={{ flex: 1, gap: space.hair }}>
        <Txt type="strong" color={kind === "tip" ? "ink" : COLOR[kind]}>{title}</Txt>
        {text && <RichText color="muted" segments={parseBold(text)} />}
        {children && <View style={{ paddingTop: space.md, alignItems: "flex-start" }}>{children}</View>}
      </View>
    </View>
  );
}
