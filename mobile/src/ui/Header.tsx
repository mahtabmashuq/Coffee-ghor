import { useState, type ReactNode } from "react";
import { View } from "react-native";

import { goBack } from "@/lib/nav";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
import { On, useGround } from "./tone";
import { useTextScale } from "./textScale";
import { Txt } from "./Txt";

export type HeaderProps = {
  title?: string;
  /** Defaults to going back. Pass null for a screen with no way back, such as a tab. */
  onBack?: (() => void) | null;
  /** "x" for sheets and for leaving a recipe. */
  backIcon?: Extract<IconName, "back" | "x">;
  /** Read out for the back control, and shown next to it when `showBackLabel` is set. */
  backLabel?: string;
  showBackLabel?: boolean;
  right?: ReactNode;
  /** Over a picture: the way back is a round button on a dark veil, and the words are cream. <Screen hero> sets it. */
  art?: boolean;
};

export function Header({ title, onBack = () => goBack(), backIcon = "back", backLabel = backIcon === "x" ? "Close" : "Back", showBackLabel, right, art = useGround() === "art" }: HeaderProps) {
  const p = usePalette();
  const scale = Math.min(1.3, useTextScale());
  const [slot, setSlot] = useState(0);
  // Too little room between the two sides for the longest word: the title takes a line of its own instead of breaking in half.
  const longest = Math.max(0, ...(title ?? "").split(" ").map((w) => w.length));
  const below = slot > 0 && longest * 12 * scale > slot;
  const words = title ? <Txt type={onBack ? "section" : "title"} heading>{title}</Txt> : null;
  const bar = (
    <View style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.xs, paddingVertical: space.xs }}>
      {onBack && (
        <Press
          onPress={onBack} haptic="none" feedback="dim" accessibilityLabel={backLabel}
          // Pulled left so the arrow, not its touch area, lines up with the text below.
          style={{ minWidth: size.touch, minHeight: size.touch, justifyContent: "center", marginLeft: art ? -space.xs : -space.md, paddingHorizontal: art && !showBackLabel ? 0 : space.md, backgroundColor: art ? p.veil : undefined, flexDirection: "row", alignItems: "center", gap: space.xs, ...corner(radius.touch) }}
        >
          <Icon name={backIcon} />
          {showBackLabel && <Txt type="strong">{backLabel}</Txt>}
        </Press>
      )}
      <View style={{ flex: 1 }} onLayout={(e) => setSlot(e.nativeEvent.layout.width)}>{!below && words}</View>
      {right}
    </View>
  );
  const all = below ? <View style={{ paddingBottom: space.xs }}>{bar}{words}</View> : bar;
  return art ? <On ground="art">{all}</On> : all;
}
