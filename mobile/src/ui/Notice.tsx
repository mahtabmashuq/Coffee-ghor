import type { ReactNode } from "react";
import { View } from "react-native";

import { parseBold } from "@/core/index.ts";
import { corner, radius, space, usePalette } from "@/theme";
import { Icon, type ColorToken } from "./Icon";
import { OnSurface, useNoticeFill } from "./Surface";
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

const COLOR = { bad: "bad", warn: "warn", tip: "ok" } as const satisfies Record<NoticeProps["kind"], ColorToken>;

export function Notice({ kind, title, text, children }: NoticeProps) {
  const p = usePalette();
  const fill = useNoticeFill();
  return (
    <View accessibilityRole={kind === "bad" ? "alert" : undefined} style={{ flexDirection: "row", gap: space.md, padding: space.lg, ...corner(radius.group), backgroundColor: p[fill] }}>
      <Icon name={kind} color={COLOR[kind]} />
      <View style={{ flex: 1, gap: space.xs }}>
        <Txt type="strong" color={COLOR[kind]}>{title}</Txt>
        {text && <RichText segments={parseBold(text)} />}
        {children && <OnSurface value={fill === "surface"}><View style={{ paddingTop: space.sm, alignItems: "flex-start" }}>{children}</View></OnSurface>}
      </View>
    </View>
  );
}
