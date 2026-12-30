import { Text, type TextProps, type TextStyle } from "react-native";

import type { Segment } from "@/core/index.ts";
import { fonts, type, usePalette, type TypeRole } from "@/theme";
import type { ColorToken } from "./Icon";
import { previewScale } from "./textScale";

/** Titles, the timer and numbers are already large, so they stop growing sooner than words you read. */
const CAP: Record<TypeRole, number> = {
  timer: 1.3, xp: 1.3, title: 1.3, plate: 1.3, section: 1.3,
  step: 2, button: 2, body: 2, strong: 2, small: 2, smallStrong: 2,
};

export type TxtProps = Omit<TextProps, "role"> & {
  type?: TypeRole;
  color?: ColorToken;
  /** Fixed-width figures, for numbers that change in place. */
  tabular?: boolean;
  align?: TextStyle["textAlign"];
  /** Announced as a heading. On by default for title and section. */
  heading?: boolean;
};

export function Txt({ type: role = "body", color = "ink", tabular, align, heading = role === "title" || role === "section", style, maxFontSizeMultiplier, ...rest }: TxtProps) {
  const p = usePalette();
  const t = type[role];
  // A caller can only ask for less growth than the role allows.
  const cap = Math.min(CAP[role], maxFontSizeMultiplier || CAP[role]);
  const zoom = Math.min(cap, previewScale);
  return (
    <Text
      accessibilityRole={heading ? "header" : undefined}
      maxFontSizeMultiplier={cap}
      {...rest}
      style={[
        t,
        zoom !== 1 && { fontSize: t.fontSize * zoom, lineHeight: t.lineHeight * zoom },
        { color: p[color], textAlign: align, includeFontPadding: false },
        // Young Serif draws old-style figures that dip below the line unless asked for lining ones.
        t.fontFamily === fonts.display ? { fontVariant: tabular ? ["lining-nums", "tabular-nums"] : ["lining-nums"] } : tabular && { fontVariant: ["tabular-nums"] },
        style,
      ]}
    />
  );
}

export type RichTextProps = Omit<TxtProps, "children"> & { segments: Segment[] };

/** Core text with its **bold** parts, from parseBold or a lesson block. */
export function RichText({ segments, ...rest }: RichTextProps) {
  return (
    <Txt {...rest}>
      {segments.map((s, i) => (s.bold ? <Text key={i} style={{ fontFamily: fonts.bold }}>{s.text}</Text> : s.text))}
    </Txt>
  );
}
