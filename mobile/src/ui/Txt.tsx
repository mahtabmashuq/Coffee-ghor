import { Platform, Text, type TextProps, type TextStyle } from "react-native";

import type { Segment } from "@/core/index.ts";
import { useAccess } from "@/lib/access";
import { fonts, type, usePalette, type TypeRole } from "@/theme";
import type { ColorToken } from "./Icon";
import { useTone } from "./tone";
import { previewScale } from "./textScale";

/** The timer and numbers are already large, so they stop growing sooner. A heading stops where it is still larger than the words under it. */
const CAP: Record<TypeRole, number> = {
  hero: 1.3, figure: 1.3, amount: 1.4, title: 1.6, section: 1.7,
  step: 2, row: 2, button: 2, body: 2, strong: 2, small: 2, smallStrong: 2,
};

const HEADS: ReadonlySet<TypeRole> = new Set(["hero", "title", "section"]);
/** The browser's names for the same thing as lineBreakStrategyIOS: no last line with one word on it. */
const wrap = (heads: boolean) => (Platform.OS === "web" ? ({ textWrap: heads ? "balance" : "pretty" } as TextStyle) : undefined);
/** Bold Text on iPhone. The system does not thicken fonts it did not bring, so each weight moves up one. */
const BOLDER: Record<string, string> = { [fonts.text]: fonts.semi, [fonts.semi]: fonts.bold };

export type TxtProps = Omit<TextProps, "role"> & {
  type?: TypeRole;
  color?: ColorToken;
  /** Fixed-width figures, for numbers that change in place. */
  tabular?: boolean;
  align?: TextStyle["textAlign"];
  /** Announced as a heading. On by default for hero, title and section. */
  heading?: boolean;
};

export function Txt({ type: role = "body", color = "ink", tabular, align, heading = HEADS.has(role), style, maxFontSizeMultiplier, ...rest }: TxtProps) {
  const p = usePalette();
  const tone = useTone(color);
  const t = type[role];
  const { bold } = useAccess();
  // A caller can only ask for less growth than the role allows.
  const cap = Math.min(CAP[role], maxFontSizeMultiplier || CAP[role]);
  const zoom = Math.min(cap, previewScale);
  return (
    <Text
      accessibilityRole={heading ? "header" : undefined}
      maxFontSizeMultiplier={cap}
      lineBreakStrategyIOS="push-out" textBreakStrategy={HEADS.has(role) ? "balanced" : "highQuality"}
      {...rest}
      style={[
        t, wrap(HEADS.has(role)),
        bold && t.fontFamily in BOLDER && { fontFamily: BOLDER[t.fontFamily] },
        zoom !== 1 && { fontSize: t.fontSize * zoom, lineHeight: t.lineHeight * zoom },
        { color: p[tone], textAlign: align, includeFontPadding: false },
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
